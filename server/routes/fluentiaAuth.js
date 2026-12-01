// server/routes/fluentiaAuth
const express = require("express");
const router = express.Router();
const fluentiaDb = require("../config/fluentiaDb");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const { generateFluentiaLink } = require("../utils/fluentiaLink");

require("dotenv").config();

router.post("/register", async (req, res) => {
  const { name, email, password, gender } = req.body;

  if (!name || !email || !password) {
    return res.status(400).json({
      message: "Veuillez remplir tous les champs obligatoires."
    });
  }

  try {
    const cleanName = name.trim();
    const cleanEmail = email.trim().toLowerCase();

    fluentiaDb.query(
      "SELECT id FROM users WHERE email = ? LIMIT 1",
      [cleanEmail],
      async (err, results) => {
        if (err) {
          console.error("FLUENTIA REGISTER CHECK ERROR:", err);
          return res.status(500).json({
            message: "Erreur serveur."
          });
        }

        if (results.length > 0) {
          return res.status(409).json({
            message: "Cette adresse e-mail est déjà utilisée."
          });
        }

        const hashedPassword = await bcrypt.hash(password, 10);

        const sql = `
          INSERT INTO users
          (name, gender, email, password)
          VALUES (?, ?, ?, ?)
        `;

        fluentiaDb.query(
          sql,
          [
            cleanName,
            gender || "other",
            cleanEmail,
            hashedPassword
          ],
          (err, result) => {
            if (err) {
              console.error("FLUENTIA REGISTER ERROR:", err);

              return res.status(500).json({
                message: "Impossible de créer le compte."
              });
            }

            const user = {
              id: result.insertId,
              name: cleanName,
              email: cleanEmail,
              gender: gender || "other"
            };

            const token = jwt.sign(
              {
                id: user.id,
                email: user.email,
                name: user.name,
                gender: user.gender || "other",
                app: "fluentia"
              },
              process.env.JWT_SECRET,
              {
                expiresIn: "1d"
              }
            );
            // Générer un nouveau lien Fluentia
            const fluentiaLink = generateFluentiaLink(user.id);

            return res.status(201).json({
              message: "Compte Fluentia créé avec succès.",
              token,
              fluentiaLink: fluentiaLink.url,
              user
            });
          }
        );
      }
    );
  } catch (error) {
    console.error("FLUENTIA REGISTER ERROR:", error);

    return res.status(500).json({
      message: "Erreur serveur."
    });
  }
});

router.post("/login", (req, res) => {
  const { email, password } = req.body;

  if (!email || !password) {
    return res.status(400).json({
      message: "Veuillez entrer votre e-mail et votre mot de passe."
    });
  }

  const cleanEmail = email.trim().toLowerCase();

  fluentiaDb.query(
    `
      SELECT *
      FROM users
      WHERE email = ?
      LIMIT 1
    `,
    [cleanEmail],
    async (err, results) => {
      if (err) {
        console.error("FLUENTIA LOGIN ERROR:", err);

        return res.status(500).json({
          message: "Erreur serveur."
        });
      }

      if (!results.length) {
        return res.status(401).json({
          message: "Utilisateur introuvable."
        });
      }

      const user = results[0];

      const passwordMatch = await bcrypt.compare(
        password,
        user.password
      );

      if (!passwordMatch) {
        return res.status(401).json({
          message: "Mot de passe incorrect."
        });
      }

      const token = jwt.sign(
        {
          id: user.id,
          email: user.email,
          name: user.name,
          app: "fluentia"
        },
        process.env.JWT_SECRET,
        {
          expiresIn: "1d"
        }
      );
      // Générer un nouveau lien à chaque connexion
      const fluentiaLink = generateFluentiaLink(user.id);

      return res.json({
        message: "Connexion Fluentia réussie.",
        token,
        fluentiaLink: fluentiaLink.url,
        user: {
          id: user.id,
          name: user.name,
          email: user.email,
          gender: user.gender || "other"
        }
      });
    }
  );
});

module.exports = router;