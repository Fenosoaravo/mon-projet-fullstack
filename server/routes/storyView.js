// /server/routes/storyView.js

const express = require("express");
const router = express.Router();
const db = require("../config/db");

router.post("/:storyId", (req, res) => {

  const { storyId } = req.params;
  const { viewerId } = req.body;

  const sql = `
    INSERT IGNORE INTO story_views
    (story_id, viewer_id)
    VALUES (?, ?)
  `;

  db.query(
    sql,
    [storyId, viewerId],
    (err) => {

      if (err) {
        console.error(err);
        return res.status(500).json(err);
      }

      res.json({
        message: "Vue story enregistrée",
      });

    }
  );

});

module.exports = router;