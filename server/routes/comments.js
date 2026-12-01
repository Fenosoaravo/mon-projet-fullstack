const express = require('express');
const router = express.Router();
const db = require('../config/db');

// ===============================
// GET COMMENTS
// ===============================
router.get('/:postId', (req, res) => {

  const { postId } = req.params;
  const userId = req.query.userId;

  const sql = `
    SELECT
      comments.*,
      users.name AS username,
      users.gender,
      profiles.avatar,

      SUM(CASE WHEN react_coms.type = 'like' THEN 1 ELSE 0 END) AS likeCount,
      SUM(CASE WHEN react_coms.type = 'heart' THEN 1 ELSE 0 END) AS heartCount,
      SUM(CASE WHEN react_coms.type = 'laugh' THEN 1 ELSE 0 END) AS laughCount,
      SUM(CASE WHEN react_coms.type = 'angry' THEN 1 ELSE 0 END) AS angryCount,

      MAX(
        CASE
          WHEN react_coms.user_id = ?
          THEN react_coms.type
          ELSE NULL
        END
      ) AS userReaction

    FROM comments

    JOIN users
    ON comments.user_id = users.id

    LEFT JOIN profiles
    ON users.id = profiles.user_id

    LEFT JOIN react_coms
    ON comments.id = react_coms.comment_id

    WHERE comments.post_id = ?
    AND comments.id NOT IN (
      SELECT comment_id
      FROM hidden_comments
      WHERE user_id = ?
    )

    GROUP BY comments.id

    ORDER BY comments.created_at ASC
  `;

  db.query(sql, [userId, postId, userId], (err, results) => {

    if (err) {
      console.error(err);
      return res.status(500).json({
        message: "Erreur serveur",
        error: err.message
      });
    }

    res.json(results);
  });
});

// ===============================
// ADD COMMENT
// ===============================
router.post('/', (req, res) => {

  const { content, userId, postId } = req.body;

  if (!content || !content.trim()) {
    return res.status(400).json({
      message: "Commentaire vide."
    });
  }

  const sql = `
    INSERT INTO comments
    (content, user_id, post_id)
    VALUES (?, ?, ?)
  `;

  db.query(sql, [content.trim(), userId, postId], (err) => {

    if (err) {
      console.error(err);

      return res.status(500).json({
        message: "Erreur ajout commentaire",
        error: err.message
      });
    }

    res.json({
      message: "Commentaire ajouté"
    });
  });
});

// ===============================
// REPLY COMMENT
// ===============================
router.post('/reply', (req, res) => {

  const { content, userId, postId, parentId } = req.body;

  if (!content || !content.trim()) {
    return res.status(400).json({
      message: "Commentaire vide."
    });
  }

  const sql = `
    INSERT INTO comments
    (content, user_id, post_id, parent_id)
    VALUES (?, ?, ?, ?)
  `;

  db.query(
    sql,
    [content.trim(), userId, postId, parentId],
    (err) => {

      if (err) {
        console.error(err);

        return res.status(500).json({
          message: "Erreur réponse commentaire",
          error: err.message
        });
      }

      res.json({
        message: "Réponse ajoutée"
      });
    }
  );
});

// ===============================
// UPDATE COMMENT
// ===============================
router.put('/:commentId', (req, res) => {

  const { commentId } = req.params;
  const { content, userId } = req.body;

  console.log("BODY:", req.body);

  if (!content || !content.trim()) {
    return res.status(400).json({
      message: "Commentaire vide"
    });
  }

  const sql = `
    UPDATE comments
    SET content = ?
    WHERE id = ? AND user_id = ?
  `;

  db.query(
    sql,
    [content.trim(), commentId, userId],
    (err, result) => {

      if (err) {
        console.error("UPDATE ERROR:", err);

        return res.status(500).json({
          message: "Erreur modification commentaire",
          error: err.message
        });
      }

      if (result.affectedRows === 0) {
        return res.status(403).json({
          message: "Non autorisé ou commentaire introuvable"
        });
      }

      res.json({
        message: "Commentaire modifié"
      });
    }
  );
});

// ===============================
// DELETE COMMENT
// ===============================
router.delete('/:commentId', (req, res) => {

  const { commentId } = req.params;
  const { userId } = req.body;

  const sql = `
    DELETE FROM comments
    WHERE id = ? AND user_id = ?
  `;

  db.query(sql, [commentId, userId], (err, result) => {

    if (err) {
      console.error(err);

      return res.status(500).json({
        message: "Erreur suppression commentaire",
        error: err.message
      });
    }

    if (result.affectedRows === 0) {
      return res.status(403).json({
        message: "Non autorisé"
      });
    }

    res.json({
      message: "Commentaire supprimé"
    });
  });
});

// ===============================
// HIDE COMMENT
// ===============================
router.post('/hide/:commentId', (req, res) => {

  const { commentId } = req.params;
  const { userId } = req.body;

  const sql = `
    INSERT INTO hidden_comments
    (user_id, comment_id)
    VALUES (?, ?)
  `;

  db.query(sql, [userId, commentId], (err) => {

    if (err) {
      console.error(err);

      return res.status(500).json({
        message: "Erreur hide commentaire",
        error: err.message
      });
    }

    res.json({
      message: "Commentaire masqué"
    });
  });
});

// ===============================
// REPORT COMMENT
// ===============================
router.post('/report/:commentId', (req, res) => {

  const { commentId } = req.params;
  const { userId, reason } = req.body;

  const sql = `
    INSERT INTO reported_comments
    (user_id, comment_id, reason)
    VALUES (?, ?, ?)
  `;

  db.query(
    sql,
    [userId, commentId, reason || "signalé"],
    (err) => {

      if (err) {
        console.error(err);

        return res.status(500).json({
          message: "Erreur signalement commentaire",
          error: err.message
        });
      }

      res.json({
        message: "Commentaire signalé"
      });
    }
  );
});

module.exports = router;