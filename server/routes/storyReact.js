const express = require("express");
const router = express.Router();
const db = require("../config/db");

// ===============================
// REACT STORY
// ===============================
router.post("/:storyId", (req, res) => {

  const { storyId } = req.params;

  const {
    userId,
    reaction
  } = req.body;

  if (!userId || !reaction) {
    return res.status(400).json({
      message: "Missing data"
    });
  }

  // vérifier si déjà réaction
  const checkSql = `
    SELECT * FROM story_reactions
    WHERE story_id = ?
    AND user_id = ?
  `;

  db.query(
    checkSql,
    [storyId, userId],
    (err, result) => {

      if (err) {
        console.error(err);
        return res.status(500).json(err);
      }

      // déjà existant → update
      if (result.length > 0) {

        const updateSql = `
          UPDATE story_reactions
          SET reaction = ?
          WHERE story_id = ?
          AND user_id = ?
        `;

        db.query(
          updateSql,
          [reaction, storyId, userId],
          (err2) => {

            if (err2) {
              console.error(err2);
              return res.status(500).json(err2);
            }

            return res.json({
              message: "Reaction updated"
            });

          }
        );

      } else {

        // nouvelle réaction
        const insertSql = `
          INSERT INTO story_reactions
          (story_id, user_id, reaction)
          VALUES (?, ?, ?)
        `;

        db.query(
          insertSql,
          [storyId, userId, reaction],
          (err3) => {

            if (err3) {
              console.error(err3);
              return res.status(500).json(err3);
            }

            return res.json({
              message: "Reaction added"
            });

          }
        );

      }

    }
  );

});

module.exports = router;