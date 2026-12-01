// server/routes/auth
const express = require('express');
const router = express.Router();
const db = require("../config/db");
// const db = require("../config/fluentiaDb");
const fluentiaDb = require("../config/fluentiaDb");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const { generateFluxUserLink, verifyFluxUserLink } = require("../utils/fluxUserLink");
require('dotenv').config();

// ================= REGISTER =================
router.post('/register', async (req, res) => {
  const { name, gender, email, password } = req.body;

  if (!name || !email || !password) {
    return res.status(400).json({ message: "Champs manquants" });
  }

  try {
    const safeGender = gender || "other";

    const hashedPassword = await bcrypt.hash(password, 10);

    const sql =
      "INSERT INTO users (name, gender, email, password) VALUES (?, ?, ?, ?)";

      db.query(sql, [name, safeGender, email, hashedPassword], (err, result) => {
        if (err) {
          console.error("REGISTER ERROR:", err);
          return res.status(500).json({ message: "Erreur serveur"
          });
        }

        const userId = result.insertId;

        const fluxUserLink = generateFluxUserLink(userId);

        res.status(201).json({ message: "Utilisateur créé avec succès",
          fluxUserLink: fluxUserLink.url
        });
      }
    );

  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Erreur serveur" });
  }
});

// ================= LOGIN =================
router.post("/login", (req, res) => {
  const { email, password } = req.body;

  const sql = "SELECT * FROM users WHERE email = ?";

  db.query(sql, [email], async (err, results) => {
    if (err) {
      console.error("LOGIN ERROR:", err);
      return res.status(500).json({ message: "Erreur serveur" });
    }

    if (!results.length) {
      return res.status(400).json({ message: "Utilisateur introuvable" });
    }

    const user = results[0];

    const isMatch = await bcrypt.compare(password, user.password);

    if (!isMatch) {
      return res.status(400).json({ message: "Mot de passe incorrect" });
    }

    const token = jwt.sign(
      { id: user.id, email: user.email },
      process.env.JWT_SECRET,
      { expiresIn: "1d" }
    );

    // Générer un nouveau lien sécurisé pour l'utilisateur Flux
    const fluxUserLink = generateFluxUserLink(user.id);

    res.json({
      message: "Connexion réussie",
      token,
      fluxUserLink: fluxUserLink.url,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
      },
    });
  });
});

// ================= VERIFY FLUX SECURE LINK =================

router.get("/secure-link/:token", (req, res) => {
  try {
    const secureLinkToken = req.params.token;

    const payload = verifyFluxUserLink(secureLinkToken);

    if (!payload) {
      return res.status(401).json({
        message: "Lien sécurisé invalide ou expiré."
      });
    }

    db.query(
      "SELECT id, name, email FROM users WHERE id = ? LIMIT 1",
      [payload.id],
      (err, results) => {
        if (err) {
          console.error("FLUX SECURE LINK ERROR:", err);

          return res.status(500).json({
            message: "Erreur serveur."
          });
        }

        if (!results.length) {
          return res.status(404).json({
            message: "Utilisateur introuvable."
          });
        }

        const user = results[0];

        // Générer un JWT de session classique
        const token = jwt.sign(
          {
            id: user.id,
            email: user.email
          },
          process.env.JWT_SECRET,
          {
            expiresIn: "1d"
          }
        );

        return res.status(200).json({
          message: "Lien sécurisé validé.",
          token,
          user
        });
      }
    );

  } catch (error) {
    console.error("FLUX SECURE LINK ERROR:", error);

    return res.status(500).json({
      message: "Erreur serveur."
    });
  }
});

module.exports = router;