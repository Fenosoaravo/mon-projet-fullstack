// /server/routes/notification.js:
const express = require('express');
const router = express.Router();
const db = require('../config/db');

// Récupérer les notifications d’un utilisateur
router.get('/:userId', (req, res) => {
  const { userId } = req.params;
  const sql = `
SELECT
  notifications.*,
  users.name AS sender_name,
  users.gender,
  profiles.avatar
FROM notifications
LEFT JOIN users
  ON notifications.sender_id = users.id
LEFT JOIN profiles
  ON users.id = profiles.user_id
WHERE notifications.user_id = ?
ORDER BY notifications.created_at DESC
`;
  db.query(sql, [userId], (err, results) => {
    if (err) return res.status(500).json(err);
    res.json(results);
  });
});

router.post('/', (req, res) => {
  console.log("BODY:", req.body);

  const {
    user_id,
    sender_id,
    type,
    content,
    post_id,
    comment_id,
    story_id
  } = req.body;

  // 🚫 empêcher d’envoyer notification à soi-même
  if ( user_id && sender_id && Number(user_id) === Number(sender_id) ) {
    return res.status(200).json({
      message: "Notification ignorée (self notification)"
    });
  }

  const sql = `
    INSERT INTO notifications
    (
      user_id,
      sender_id,
      type,
      content,
      post_id,
      comment_id,
      story_id
    )
    VALUES (?, ?, ?, ?, ?, ?, ?)
  `;

  db.query(
    sql,
    [
      user_id,
      sender_id,
      type,
      content,
      post_id || null,
      comment_id || null,
      story_id || null
    ],
    (err, result) => {

      if (err) {
        return res.status(500).json(err);
      }

      res.json({
        id: result.insertId,
        user_id,
        sender_id,
        type,
        content,
        post_id,
        comment_id,
        story_id
      });

    }
  );

});

// Marquer une notification comme lue
router.put('/:id/read', (req, res) => {
  const { id } = req.params;
  const sql = 'UPDATE notifications SET is_read = 1 WHERE id = ?';
  db.query(sql, [id], (err) => {
    if (err) return res.status(500).json(err);
    res.json({ message: 'Notification marquée comme lue.' });
  });
});

module.exports = router;
