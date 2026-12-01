
const express = require("express");
const router = express.Router();
const db = require("../config/fluentiaDb");
const multer = require("multer");
const path = require("path");
const fs = require("fs");

// =====================================================
// DOSSIER UPLOADS
// =====================================================

const uploadDir = path.join(__dirname, "../uploads/lessons");

if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
}

// =====================================================
// CONFIGURATION MULTER
// =====================================================

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, uploadDir);
  },

  filename: (req, file, cb) => {
    const extension = path.extname(file.originalname);
    const uniqueName =
      Date.now() + "-" + Math.round(Math.random() * 1e9);

    cb(null, uniqueName + extension);
  },
});

const fileFilter = (req, file, cb) => {
  if (file.fieldname === "image") {
    if (file.mimetype.startsWith("image/")) {
      return cb(null, true);
    }

    return cb(new Error("Le fichier doit être une image."));
  }

  if (file.fieldname === "audio") {
    if (file.mimetype.startsWith("audio/")) {
      return cb(null, true);
    }

    return cb(new Error("Le fichier doit être un fichier audio."));
  }

  cb(new Error("Champ de fichier non autorisé."));
};

const upload = multer({
  storage,
  fileFilter,
  limits: {
    fileSize: 20 * 1024 * 1024,
  },
});

/* =====================================================
   RÉCUPÉRER LES NIVEAUX D'UNE LANGUE
   GET /api/fluentia/levels/:languageId
===================================================== */

router.get("/levels/:languageId", (req, res) => {
  const { languageId } = req.params;

  if (!Number.isInteger(Number(languageId)) || Number(languageId) < 1) {
    return res.status(400).json({
      success: false,
      message: "Identifiant de langue invalide.",
    });
  }

  const sql = `
    SELECT id, language_id, code, name, level_order
    FROM levels
    WHERE language_id = ?
    ORDER BY level_order ASC
  `;

  db.query(sql, [languageId], (err, results) => {
    if (err) {
      console.error("Erreur récupération niveaux :", err);

      return res.status(500).json({
        success: false,
        message: "Erreur lors de la récupération des niveaux.",
      });
    }

    res.json({
      success: true,
      levels: results,
    });
  });
});

// =====================================================
// RÉCUPÉRER LES LEÇONS
// GET /api/fluentia/lessons
// =====================================================

router.get("/lessons", (req, res) => {
  const { languageId, levelId, section } = req.query;

  if (!languageId || !levelId || !section) {
    return res.status(400).json({
      success: false,
      message: "languageId, levelId et section sont obligatoires.",
    });
  }

  const sql = `
    SELECT
      id,
      language_id,
      level_id,
      section,
      title,
      description,
      content,
      image_url,
      audio_url,
      lesson_order,
      is_active,
      created_at,
      updated_at
    FROM lessons
    WHERE language_id = ?
      AND level_id = ?
      AND section = ?
      AND is_active = 1
    ORDER BY lesson_order ASC, id ASC
  `;

  db.query(sql, [languageId, levelId, section], (err, results) => {
    if (err) {
      console.error("Erreur récupération lessons :", err);

      return res.status(500).json({
        success: false,
        message: "Erreur lors de la récupération des leçons.",
      });
    }

    res.json({
      success: true,
      lessons: results,
    });
  });
});

// =====================================================
// CRÉER UNE LEÇON
// POST /api/fluentia/lessons
// =====================================================

router.post(
  "/lessons",
  upload.fields([
    { name: "image", maxCount: 1 },
    { name: "audio", maxCount: 1 },
  ]),
  (req, res) => {
    const {
      language_id,
      level_id,
      section,
      title,
      description,
      content,
      lesson_order,
    } = req.body;

    // -----------------------------------------------
    // VALIDATION
    // -----------------------------------------------

    const allowedSections = [
      "Vocabulary",
      "Grammar",
      "Listening",
      "Speaking",
      "Reading",
    ];

    if (
      !language_id ||
      !level_id ||
      !section ||
      !title ||
      !content
    ) {
      return res.status(400).json({
        success: false,
        message: "Veuillez remplir les champs obligatoires.",
      });
    }

    if (!allowedSections.includes(section)) {
      return res.status(400).json({
        success: false,
        message: "Section de leçon invalide.",
      });
    }

    if (
      !Number.isInteger(Number(language_id)) ||
      !Number.isInteger(Number(level_id)) ||
      !Number.isInteger(Number(lesson_order || 1)) ||
      Number(lesson_order || 1) < 1
    ) {
      return res.status(400).json({
        success: false,
        message: "Les identifiants ou l'ordre de la leçon sont invalides.",
      });
    }

    // -----------------------------------------------
    // VÉRIFIER LA LANGUE ET LE NIVEAU
    // -----------------------------------------------

    const checkSql = `
      SELECT l.id
      FROM levels l
      INNER JOIN languages lang
        ON lang.id = l.language_id
      WHERE lang.id = ?
        AND l.id = ?
      LIMIT 1
    `;

    db.query(
      checkSql,
      [language_id, level_id],
      (checkError, rows) => {
        if (checkError) {
          console.error("Erreur vérification niveau :", checkError);

          return res.status(500).json({
            success: false,
            message: "Erreur lors de la vérification du niveau.",
          });
        }

        if (rows.length === 0) {
          return res.status(400).json({
            success: false,
            message: "Cette langue et ce niveau ne correspondent pas.",
          });
        }

        // ---------------------------------------------
        // CHEMINS DES FICHIERS
        // ---------------------------------------------

        const image_url = req.files?.image?.[0]
          ? "/uploads/lessons/" + req.files.image[0].filename
          : null;

        const audio_url = req.files?.audio?.[0]
          ? "/uploads/lessons/" + req.files.audio[0].filename
          : null;

        // ---------------------------------------------
        // INSERTION
        // ---------------------------------------------

        const insertSql = `
          INSERT INTO lessons (
            language_id,
            level_id,
            section,
            title,
            description,
            content,
            image_url,
            audio_url,
            lesson_order,
            is_active
          )
          VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 1)
        `;

        const values = [
          language_id,
          level_id,
          section,
          title.trim(),
          description || "",
          content,
          image_url,
          audio_url,
          Number(lesson_order || 1),
        ];

        db.query(insertSql, values, (insertError, result) => {
          if (insertError) {
            console.error("Erreur insertion lesson :", insertError);

            return res.status(500).json({
              success: false,
              message: "Impossible d'enregistrer la leçon.",
            });
          }

          res.status(201).json({
            success: true,
            message: "Leçon créée avec succès.",
            lessonId: result.insertId,
          });
        });
      }
    );
  }
);

// =====================================================
// GESTION DES ERREURS MULTER
// =====================================================

router.use((err, req, res, next) => {
  if (err instanceof multer.MulterError) {
    return res.status(400).json({
      success: false,
      message: err.message,
    });
  }

  if (err) {
    return res.status(400).json({
      success: false,
      message: err.message || "Erreur lors de l'envoi des fichiers.",
    });
  }

  next();
});

module.exports = router;