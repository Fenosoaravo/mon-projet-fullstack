// social-media-app-izp/backend/routes/reactCom.js
const express = require('express');
const router = express.Router();
const db = require('../config/db');

// Ajouter ou mettre à jour une réaction sur un commentaire
router.post('/:commentId', (req, res) => {
    const { commentId } = req.params;
    const { userId, reaction } = req.body;

    const checkSql = 'SELECT * FROM react_coms WHERE user_id = ? AND comment_id = ?';
    db.query(checkSql, [userId, commentId], (err, results) => {
        if (err) return res.status(500).json(err);

        if (results.length === 0) {
            const insertSql = 'INSERT INTO react_coms (user_id, comment_id, type, `like`, heart, laugh, angry) VALUES (?, ?, ?, ?, ?, ?, ?)';
            const like = reaction === 'like' ? 1 : 0;
            const heart = reaction === 'heart' ? 1 : 0;
            const laugh = reaction === 'laugh' ? 1 : 0;
            const angry = reaction === 'angry' ? 1 : 0;

            db.query(insertSql, [userId, commentId, reaction, like, heart, laugh, angry], (err, result) => {
                if (err) return res.status(500).json(err);
                return res.json({ message: 'Reaction added successfully' });
            });
        } else {
            const updateSql = 'UPDATE react_coms SET type = ?, `like` = ?, heart = ?, laugh = ?, angry = ? WHERE user_id = ? AND comment_id = ?';
            const like = reaction === 'like' ? 1 : 0;
            const heart = reaction === 'heart' ? 1 : 0;
            const laugh = reaction === 'laugh' ? 1 : 0;
            const angry = reaction === 'angry' ? 1 : 0;

            db.query(updateSql, [reaction, like, heart, laugh, angry, userId, commentId], (err, result) => {
                if (err) return res.status(500).json(err);
                return res.json({ message: 'Reaction updated successfully' });
            });
        }
    });
});

// Récupérer les réactions d'un commentaire
router.get('/:commentId', (req, res) => {
    const { commentId } = req.params;
    const sql = `
        SELECT
            SUM(CASE WHEN \`like\` = 1 THEN 1 ELSE 0 END) AS likeCount,
            SUM(CASE WHEN heart = 1 THEN 1 ELSE 0 END) AS heartCount,
            SUM(CASE WHEN angry = 1 THEN 1 ELSE 0 END) AS angryCount
        FROM react_coms
        WHERE comment_id = ?
    `;
    db.query(sql, [commentId], (err, result) => {
        if (err) return res.status(500).json(err);
        res.json(result[0]);
    });
});

module.exports = router;
