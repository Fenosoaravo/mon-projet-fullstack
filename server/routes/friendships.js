const express = require("express");
const router = express.Router();
const db = require("../config/db");
const verifyToken = require("../middleware/authMiddleware");

// =============================
// 🔹 SEND FRIEND REQUEST
// =============================
router.post("/request/:friendId", verifyToken, (req, res) => {
  const userId = req.user.id;
  const friendId = req.params.friendId;

  if (userId == friendId) {
    return res.status(400).json({ message: "Impossible de s'ajouter soi-même" });
  }

  // vérifier si déjà existant
  const checkSql = `
    SELECT * FROM friendships
    WHERE (user_id = ? AND friend_id = ?)
       OR (user_id = ? AND friend_id = ?)
  `;

  db.query(checkSql, [userId, friendId, friendId, userId], (err, result) => {
    if (err) return res.status(500).json(err);

    if (result.length > 0) {
      return res.status(400).json({ message: "Déjà en relation ou en attente" });
    }

    const insertSql = `
      INSERT INTO friendships (user_id, friend_id, demande)
      VALUES (?, ?, 'pending')
    `;

    db.query(insertSql, [userId, friendId], (err2) => {
      if (err2) return res.status(500).json(err2);

      res.json({ message: "Demande envoyée ✅" });
    });
  });
});

// =============================
// 🔹 GET FRIEND REQUESTS (RECEIVED)
// =============================
router.get("/requests", verifyToken, (req, res) => {
  const userId = req.user.id;

  const sql = `
    SELECT f.id AS request_id, u.id AS user_id, u.id AS sender_id, u.name, u.gender, p.avatar, u.last_seen
    FROM friendships f
    JOIN users u ON u.id = f.user_id
    LEFT JOIN profiles p ON p.user_id = u.id
    WHERE f.friend_id = ? AND f.demande = 'pending'
  `;

  db.query(sql, [userId], (err, result) => {
    if (err) return res.status(500).json(err);

    res.json(result);
  });
});

// =============================
// 🔹 ACCEPT REQUEST
// =============================
router.put("/accept/:id", verifyToken, (req, res) => {
  const sql = `
    UPDATE friendships
    SET demande = 'accepted'
    WHERE id = ?
  `;

  db.query(sql, [req.params.id], (err) => {
    if (err) return res.status(500).json(err);

    res.json({ message: "Ami ajouté ✅" });
  });
});

// =============================
// 🔹 DECLINE REQUEST
// =============================
router.put("/decline/:id", verifyToken, (req, res) => {
  const sql = `
    UPDATE friendships
    SET demande = 'declined'
    WHERE id = ?
  `;

  db.query(sql, [req.params.id], (err) => {
    if (err) return res.status(500).json(err);

    res.json({ message: "Demande refusée ❌" });
  });
});

// =============================
// 🔹 GET FRIENDS (STATUS TAB)
// =============================
router.get("/", verifyToken, (req, res) => {
  const userId = req.user.id;

  const sql = `
    SELECT u.id, u.name, u.gender, p.avatar, u.last_seen
    FROM friendships f
    JOIN users u
      ON (u.id = f.friend_id AND f.user_id = ?)
      OR (u.id = f.user_id AND f.friend_id = ?)
    LEFT JOIN profiles p ON p.user_id = u.id
    WHERE f.demande = 'accepted'
  `;

  db.query(sql, [userId, userId], (err, result) => {
    if (err) return res.status(500).json(err);

    res.json(result);
  });
});

// =============================
// 🔹 SUGGESTIONS (NOT FRIENDS)
// =============================
router.get("/suggestions", verifyToken, (req, res) => {
  const userId = req.user.id;

  const sql = `
  SELECT u.id, u.name, u.gender, p.avatar, u.last_seen
  FROM users u
  LEFT JOIN profiles p ON p.user_id = u.id
  WHERE u.id != ?
  AND u.id NOT IN (
    SELECT
      CASE
        WHEN user_id = ? THEN friend_id
        ELSE user_id
      END
    FROM friendships
    WHERE user_id = ? OR friend_id = ?
  )
  LIMIT 10
`;

  db.query(sql, [userId, userId, userId, userId], (err, result) => {
    if (err) return res.status(500).json(err);

    res.json(result);
  });
});

// =============================
// 🔹 COUNT FRIENDS
// =============================
router.get("/count/:userId", (req, res) => {
  const userId = req.params.userId;

  const sql = `
    SELECT COUNT(*) AS total
    FROM friendships
    WHERE (user_id = ? OR friend_id = ?)
    AND demande = 'accepted'
  `;

  db.query(sql, [userId, userId], (err, result) => {
    if (err) return res.status(500).json(err);

    res.json({
      total: result[0].total,
    });
  });
});

module.exports = router;