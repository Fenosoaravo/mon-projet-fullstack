// server/routes/userAbout.js:
const express = require("express");
const router = express.Router();
const db = require('../config/db');

// ===============================
// GET ABOUT USER
// ===============================
router.get("/:userId", (req, res) => {

  const { userId } = req.params;

  const sql = `
    SELECT *
    FROM user_about
    WHERE user_id = ?
  `;

  db.query(sql, [userId], (err, result) => {

    if (err) {
      console.error(err);
      return res.status(500).json({
        error: "Erreur serveur",
      });
    }

    // si vide
    if (result.length === 0) {

      return res.json({
        citizen: "",
        private_email: "",
        job: "",
        school: "",
        relationship_status: "single",
        infoline: "",
      });

    }

    res.json(result[0]);

  });

});

// ===============================
// UPDATE / CREATE ABOUT USER
// ===============================
router.post("/", (req, res) => {

  const {
    user_id,
    citizen,
    private_email,
    job,
    school,
    relationship_status,
    infoline,
    bio
  } = req.body;

  // vérifier si existe déjà
  const checkSql = `
    SELECT * FROM user_about
    WHERE user_id = ?
  `;

  db.query(checkSql, [user_id], (err, result) => {

    if (err) {
      console.error(err);
      return res.status(500).json({
        error: "Erreur serveur",
      });
    }

    // =========================
    // UPDATE
    // =========================
    if (result.length > 0) {

      const updateSql = `
        UPDATE user_about
        SET
          citizen = ?,
          private_email = ?,
          job = ?,
          school = ?,
          relationship_status = ?,
          infoline = ?,
          bio=?
        WHERE user_id = ?
      `;

      db.query(
        updateSql,
        [
          citizen,
          private_email,
          job,
          school,
          relationship_status,
          infoline,
          bio,
          user_id,
        ],
        (err) => {

          if (err) {
            console.error(err);
            return res.status(500).json({
              error: "Erreur update",
            });
          }

          return res.json({
            success: true,
            message: "About mis à jour",
          });

        }
      );

    }

    // =========================
    // INSERT
    // =========================
    else {

      const insertSql = `
        INSERT INTO user_about (
          user_id,
          citizen,
          private_email,
          job,
          school,
          relationship_status,
          infoline,
          bio
        )
        VALUES (?, ?, ?, ?, ?, ?, ?, ?)
      `;

      db.query(
        insertSql,
        [
          user_id,
          citizen,
          private_email,
          job,
          school,
          relationship_status,
          infoline,
          bio
        ],
        (err) => {

          if (err) {
            console.error(err);
            return res.status(500).json({
              error: "Erreur insertion",
            });
          }

          return res.json({
            success: true,
            message: "About créé",
          });

        }
      );

    }

  });

});

module.exports = router;