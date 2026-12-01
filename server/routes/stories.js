const express = require("express");
const router = express.Router();
const multer = require("multer");
const db = require("../config/db");

// ==========================
// MULTER CONFIG
// ==========================
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, "uploads/stories/");
  },
  filename: (req, file, cb) => {
    cb(null, Date.now() + "-" + file.originalname);
  },
});

const upload = multer({ storage });

// ==========================
// CREATE STORY
// ==========================
router.post("/", upload.single("media"), (req, res) => {
  try {
    const { userId, audience, allowed_users, hidden_users } = req.body;

    if (!userId) {
      return res.status(400).json({ message: "userId manquant" });
    }

    const media = req.file ? req.file.filename : null;

    const sql = `
      INSERT INTO stories
      (user_id, media, audience, allowed_users, hidden_users)
      VALUES (?, ?, ?, ?, ?)
    `;

    db.query(
      sql,
      [
        userId,
        media,
        audience || "public",
        allowed_users || "",
        hidden_users || "",
      ],
      (err) => {
        if (err) {
          console.error("CREATE STORY ERROR:", err);
          return res.status(500).json({ message: "Erreur serveur create story" });
        }

        res.json({ message: "Story publiée" });
      }
    );
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Erreur serveur" });
  }
});

// ==========================
// GET STORIES (FIXED)
// ==========================
router.get("/:userId", (req, res) => {
    const userId = Number(req.params.userId);

    if (isNaN(userId)) {
      return res.status(400).json({ error: "Invalid userId" });
    }

    const sql = `
      SELECT
        stories.*,
        users.name AS username,
        profiles.avatar,
        users.gender
      FROM stories
      JOIN users ON users.id = stories.user_id
      LEFT JOIN profiles ON profiles.user_id = users.id
      ORDER BY stories.id DESC
    `;

    db.query(sql, async (err, results) => {
      if (err) {
        console.error("SQL ERROR:", err.sqlMessage || err);
        return res.status(500).json({ error: err.sqlMessage });
      }

      try {
        const filtered = [];

        for (const story of results) {

          const audience = story.audience || "public";

          const hidden = (story.hidden_users || "")
            .split(",")
            .filter(Boolean)
            .map(Number);

          const allowed = (story.allowed_users || "")
            .split(",")
            .filter(Boolean)
            .map(Number);

          console.log({
            audience,
            storyUser: story.user_id,
            currentUser: userId,
            hidden,
            allowed
          });

          // 🚫 story masquée
          if (hidden.includes(userId)) continue;

          // 🌍 PUBLIC
          if (audience === "public") {
            filtered.push(story);
            continue;
          }

          // 🔒 PRIVATE
          if (audience === "private") {
            if (story.user_id === userId) {
              filtered.push(story);
            }
            continue;
          }

          // 👥 FRIENDS
          if (audience === "friends") {

            const checkFriend = `
              SELECT * FROM friendships
              WHERE demande='accepted'
              AND (
                (user_id = ? AND friend_id = ?)
                OR
                (user_id = ? AND friend_id = ?)
              )
            `;

            const isFriend = await new Promise((resolve) => {

              db.query(
                checkFriend,
                [userId, story.user_id, story.user_id, userId],
                (err, r) => {

                  if (err) {
                    console.error(
                      "FRIENDSHIP SQL ERROR:",
                      err.sqlMessage || err
                    );

                    return resolve(false);
                  }

                  resolve(r?.length > 0);
                }
              );

            });

            if (isFriend) {
              filtered.push(story);
            }

            continue;
          }

          // ⚙ CUSTOM
          if (audience === "custom") {

            // propriétaire
            if (story.user_id === userId) {
              filtered.push(story);
              continue;
            }

            // autorisé
            if (allowed.includes(userId)) {
              filtered.push(story);
            }
          }
        }

        return res.json(filtered);

      } catch (e) {
        console.error("SERVER ERROR:", e);
        return res.status(500).json({ error: "Server crash" });
      }
    });
  });

module.exports = router;