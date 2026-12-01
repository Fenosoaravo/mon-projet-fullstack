const express = require("express");
const router = express.Router();
const multer = require("multer");
const verifyToken = require("../middleware/authMiddleware");
const db = require("../config/db");
const path = require('path');
const fs = require("fs");

// STORAGE
const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, "uploads/posts"),
  filename: (req, file, cb) => {
    cb(null, Date.now() + path.extname(file.originalname));
  }
});

const upload = multer({ storage, limits: { fileSize: 10 * 1024 * 1024 } });

// CREATE POST
router.post("/", verifyToken, upload.array("files", 10), (req, res) => {
    // console.log('BODY:', req.body);
    // console.log('FILE:', req.file);
    const userId = req.user.id;

    const { content, legend, type, audience, identifiedUsers, excludedUsers } = req.body;

    // 🔥 convertir JSON string -> tableau
    let parsedIdentifiedUsers = [];
    let parsedExcludedUsers = [];

    try {
      parsedIdentifiedUsers = identifiedUsers
        ? JSON.parse(identifiedUsers)
        : [];

      parsedExcludedUsers = excludedUsers
        ? JSON.parse(excludedUsers)
        : [];

    } catch (err) {
      console.error("Erreur parse JSON:", err);
    }

    const files = req.files || [];

    // 🔥 convertir en JSON propre
    const media = files.map(file => ({
      url: file.filename,
      type: file.mimetype.startsWith("video") ? "video" : "image"
    }));

    const sql = `
      INSERT INTO posts
      (content, legend, media, type, user_id, identified_users, audience, excluded_users, expires_at)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, DATE_ADD(NOW(), INTERVAL 1 DAY))
    `;

    db.query(
      sql,
      [
        content,
        legend,
        JSON.stringify(media),
        type,
        userId,
        JSON.stringify(parsedIdentifiedUsers),
        audience,
        JSON.stringify(parsedExcludedUsers)
      ],
      (err, result) => {
        if (err) {
          console.error("SQL ERROR:", err);
          return res.status(500).json({ message: "Erreur création post" });
        }

        res.json({
          message: "Post créé avec médias ✅",
          postId: result.insertId,
          identified_users: parsedIdentifiedUsers
        });
      }
    );
});

// ================= GET ALL POSTS =================
router.get("/", verifyToken, (req, res) => {
    const currentUserId = req.user.id;

    const sql = `
      SELECT
        posts.*,
        users.name AS username,
        COALESCE(profiles.avatar, '') AS avatar,
        users.gender,
        cp.cover_photo

      FROM posts

      JOIN users
        ON posts.user_id = users.id

      LEFT JOIN profiles
        ON users.id = profiles.user_id

      LEFT JOIN cover_photos cp
        ON cp.user_id = posts.user_id

      WHERE (
        posts.expires_at IS NULL
        OR posts.expires_at > NOW()
      )

      AND (
        posts.audience = 'public'

        OR (posts.audience = 'friends' AND EXISTS (
          SELECT 1 FROM friendships
          WHERE (
            (user_id = ? AND friend_id = posts.user_id)
            OR
            (user_id = posts.user_id AND friend_id = ?)
          )
          AND demande = 'accepted'
        ))

        OR (
          posts.audience = 'friends_except'

          AND EXISTS (
            SELECT 1
            FROM friendships
            WHERE (
              (user_id = ? AND friend_id = posts.user_id)
              OR
              (user_id = posts.user_id AND friend_id = ?)
            )
            AND demande = 'accepted'
          )

          AND (
            posts.excluded_users IS NULL
            OR JSON_CONTAINS(posts.excluded_users, JSON_ARRAY(?)) = 0
          )
        )

        OR posts.user_id = ?
      )

      ORDER BY posts.created_at DESC
    `;

    db.query(
      sql,
      [currentUserId, currentUserId, currentUserId, currentUserId, currentUserId, currentUserId],
      (err, results) => {
        if (err) {
          console.error("Erreur récupération posts :", err);
          return res.status(500).json(err);
        }

        // 🔥 PARSER MEDIA JSON
        const formatted = results.map(post => ({
          ...post,
          media: post.media ? JSON.parse(post.media) : [],

          identified_users: post.identified_users ? JSON.parse(post.identified_users) : [],

          excluded_users: post.excluded_users ? JSON.parse(post.excluded_users) : []
        }));

        res.json(formatted);
        // console.log(results);
      }
    );
  });


  // ================= GET POSTS BY USER =================
  router.get("/user/:userId", verifyToken, (req, res) => {
    const userId = req.params.userId;

    const sql = `
      SELECT posts.*, users.name AS username
      FROM posts
      JOIN users ON posts.user_id = users.id
      WHERE posts.user_id = ?
      ORDER BY posts.created_at DESC
    `;

    db.query(sql, [userId], (err, data) => {
      if (err) {
        console.error("Erreur récupération posts user :", err);
        return res.status(500).json(err);
      }

      const formatted = data.map(post => ({
        ...post,
        media: post.media ? JSON.parse(post.media) : [],

        identified_users: post.identified_users ? JSON.parse(post.identified_users) : [],

        excluded_users: post.excluded_users ? JSON.parse(post.excluded_users) : []
      }));

      res.json(formatted);
    });
  });


  // ================= UPDATE POST =================
  router.put("/:postId", verifyToken, upload.array("files", 10), (req, res) => {
    const { postId } = req.params;
    const userId = req.user.id;

    const { legend, content, type, identifiedUsers } = req.body;

    let parsedIdentifiedUsers = [];

    try {
      parsedIdentifiedUsers = identifiedUsers
        ? JSON.parse(identifiedUsers)
        : [];
    } catch (err) {
      console.error(err);
    }

    const files = req.files || [];

    const media = files.map(file => ({
      url: file.filename,
      type: file.mimetype.startsWith("video") ? "video" : "image"
    }));

    let sql = `
      UPDATE posts
      SET legend = ?, content = ?, type = ?, identified_users = ?, created_at = NOW()
    `;

    let values = [legend, content, type, JSON.stringify(parsedIdentifiedUsers)];

    if (media.length > 0) {
      sql += `, media = ?`;
      values.push(JSON.stringify(media));
    }

    sql += ` WHERE id = ? AND user_id = ?`;
    values.push(postId, userId);

    db.query(sql, values, (err, result) => {
      if (err) {
        console.error("Erreur update post :", err);
        return res.status(500).json({ message: "Erreur serveur" });
      }

      if (result.affectedRows === 0) {
        return res.status(403).json({ message: "Non autorisé" });
      }

      res.json({ message: "Post mis à jour ✅" });
    });
  });


  // ================= DELETE POST =================
  router.delete("/:postId", verifyToken, (req, res) => {
    const { postId } = req.params;
    const userId = req.user.id;

    // 🔥 récupérer les fichiers pour les supprimer
    db.query(
      "SELECT media FROM posts WHERE id = ? AND user_id = ?",
      [postId, userId],
      (err, result) => {
        if (err) return res.status(500).json(err);

        if (!result.length) {
          return res.status(403).json({ message: "Non autorisé" });
        }

        const media = result[0].media ? JSON.parse(result[0].media) : [];

        // supprimer fichiers du dossier
        media.forEach(file => {
          const filePath = `uploads/posts/${file.url}`;
          if (fs.existsSync(filePath)) {
            fs.unlinkSync(filePath);
          }
        });

        // supprimer commentaires
        // db.query("DELETE FROM comments WHERE post_id = ?", [postId]);

        // supprimer post
        db.query(
          "DELETE FROM posts WHERE id = ? AND user_id = ?",
          [postId, userId],
          (err2, result2) => {
            if (err2) return res.status(500).json(err2);

            res.json({ message: "Post supprimé ✅" });
          }
        );
      }
    );
  });

module.exports = router;