const express = require('express');
const router = express.Router();
const db = require('../config/db');

// ==========================
// AJOUTER OU UPDATE REACTION
// ==========================
router.post('/:postId', (req, res) => {
    const { postId } = req.params;
    const { userId, reaction } = req.body;

    if (!userId || !reaction) {
        return res.status(400).json({
            message: "userId et reaction sont requis"
        });
    }

    const checkSql =
        'SELECT * FROM react_post WHERE user_id = ? AND post_id = ?';

    db.query(checkSql, [userId, postId], (err, results) => {

        if (err) {
            console.error(err);
            return res.status(500).json(err);
        }

        const like = reaction === 'like' ? 1 : 0;
        const heart = reaction === 'heart' ? 1 : 0;
        const angry = reaction === 'angry' ? 1 : 0;

        // ==========================
        // SI AUCUNE REACTION
        // ==========================
        if (results.length === 0) {

            const insertSql = `
                INSERT INTO react_post
                (user_id, post_id, type, \`like\`, heart, angry)
                VALUES (?, ?, ?, ?, ?, ?)
            `;

            db.query(
                insertSql,
                [userId, postId, reaction, like, heart, angry],
                (err) => {

                    if (err) {
                        console.error(err);
                        return res.status(500).json(err);
                    }

                    return res.json({
                        success: true,
                        message: 'Reaction added successfully'
                    });
                }
            );
        }

        // ==========================
        // UPDATE REACTION
        // ==========================
        else {

            const updateSql = `
                UPDATE react_post
                SET type = ?, \`like\` = ?, heart = ?, angry = ?
                WHERE user_id = ? AND post_id = ?
            `;

            db.query(
                updateSql,
                [reaction, like, heart, angry, userId, postId],
                (err) => {

                    if (err) {
                        console.error(err);
                        return res.status(500).json(err);
                    }

                    return res.json({
                        success: true,
                        message: 'Reaction updated successfully'
                    });
                }
            );
        }
    });
});

// ==========================
// RECUPERER LES REACTIONS
// ==========================
router.get('/:postId', (req, res) => {

    const { postId } = req.params;

    const sql = `
        SELECT
            SUM(CASE WHEN \`like\` = 1 THEN 1 ELSE 0 END) AS likeCount,
            SUM(CASE WHEN heart = 1 THEN 1 ELSE 0 END) AS heartCount,
            SUM(CASE WHEN angry = 1 THEN 1 ELSE 0 END) AS angryCount
        FROM react_post
        WHERE post_id = ?
    `;

    db.query(sql, [postId], (err, result) => {

        if (err) {
            console.error(err);
            return res.status(500).json(err);
        }

        res.json(result[0]);
    });
});

router.get("/details/:postId", (req, res) => {

    const { postId } = req.params;

    const sql = `
        SELECT
            users.id,
            users.name AS username,
            profiles.avatar AS avatar,
            users.gender AS gender,
            react_post.type AS reaction
        FROM react_post

        JOIN users
            ON users.id = react_post.user_id

        LEFT JOIN profiles
            ON profiles.user_id = users.id

        WHERE react_post.post_id = ?
    `;

    db.query(sql, [postId], (err, rows) => {

        if (err) {
            console.log("DETAILS ERROR =>", err);

            return res.status(500).json({
                message: "Erreur serveur",
                error: err.message
            });
        }

        res.json(rows);
    });
});

module.exports = router;