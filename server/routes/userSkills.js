const express = require("express");
const router = express.Router();
const db = require('../config/db');

// ====================================
// GET USER SKILLS
// ====================================
router.get("/:userId", (req, res) => {

  const { userId } = req.params;

  const sql = `
    SELECT *
    FROM user_skills
    WHERE user_id = ?
    ORDER BY id DESC
  `;

  db.query(sql, [userId], (err, result) => {

    if (err) {

      console.error(err);

      return res.status(500).json({
        error: "Erreur serveur",
      });

    }

    res.json(result);

  });

});

// ====================================
// ADD SKILL
// ====================================
router.post("/", (req, res) => {

  const {
    user_id,
    skill,
  } = req.body;

  if (!skill?.trim()) {

    return res.status(400).json({
      error: "Skill vide",
    });

  }

  const sql = `
    INSERT INTO user_skills (
      user_id,
      skill
    )
    VALUES (?, ?)
  `;

  db.query(
    sql,
    [
      user_id,
      skill,
    ],
    (err, result) => {

      if (err) {

        console.error(err);

        return res.status(500).json({
          error: "Erreur insertion",
        });

      }

      res.json({
        success: true,
        id: result.insertId,
      });

    }
  );

});

// ====================================
// DELETE SKILL
// ====================================
router.delete("/:id", (req, res) => {

  const { id } = req.params;

  const sql = `
    DELETE FROM user_skills
    WHERE id = ?
  `;

  db.query(sql, [id], (err) => {

    if (err) {

      console.error(err);

      return res.status(500).json({
        error: "Erreur suppression",
      });

    }

    res.json({
      success: true,
    });

  });

});

module.exports = router;