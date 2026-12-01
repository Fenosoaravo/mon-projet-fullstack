// server/routes/fluentiaAdmin.js
const express = require("express");
const fluentiaDb = require("../config/fluentiaDb");
const { generateFluentiaLink, } = require("../utils/fluentiaLink");

const router = express.Router();

// Pool MySQL compatible avec async/await
const db = fluentiaDb.promise();

// ==========================================
// GET /api/fluentia/admin/test
// Vérifier que le routeur admin est accessible
// ==========================================
router.get("/test", (req, res) => {
  return res.status(200).json({
    success: true,
    message: "Fluentia Admin route is working.",
  });
});

// ==========================================
// GET /api/fluentia/admin/stats
// Récupérer les statistiques du dashboard
// ==========================================
// router.get("/stats", async (req, res) => {
//   try {
//     // Fonction réutilisable pour compter les enregistrements
//     const getCount = async (sql, params = []) => {
//       const [rows] = await db.query(sql, params);
//       return Number(rows[0]?.total ?? 0);
//     };

//     // Récupérer toutes les statistiques en parallèle
//     const [
//       users,
//       lessons,
//       vocabulary,
//       grammar,
//       listening,
//       exercises,
//     ] = await Promise.all([
//       // Nombre total d'utilisateurs
//       getCount("SELECT COUNT(*) AS total FROM users"),

//       // Nombre total de leçons
//       getCount("SELECT COUNT(*) AS total FROM lessons"),

//       // Leçons de vocabulaire
//       getCount(
//         "SELECT COUNT(*) AS total FROM lessons WHERE section = ?",
//         ["Vocabulary"]
//       ),

//       // Leçons de grammaire
//       getCount(
//         "SELECT COUNT(*) AS total FROM lessons WHERE section = ?",
//         ["Grammar"]
//       ),

//       // Leçons d'écoute
//       getCount(
//         "SELECT COUNT(*) AS total FROM lessons WHERE section = ?",
//         ["Listening"]
//       ),

//       // Nombre total d'exercices
//       getCount("SELECT COUNT(*) AS total FROM exercises"),
//     ]);

//     // Réponse envoyée au frontend
//     return res.status(200).json({
//       success: true,
//       stats: {
//         users,
//         lessons,
//         vocabulary,
//         grammar,
//         listening,
//         exercises,
//       },
//     });
//   } catch (error) {
//     console.error(
//       "[Fluentia Admin Stats] Erreur SQL :",
//       error
//     );

//     console.error(
//       "[Fluentia Admin Stats] Code :",
//       error.code
//     );

//     console.error(
//       "[Fluentia Admin Stats] Message :",
//       error.message
//     );

//     return res.status(500).json({
//       success: false,
//       message: "Erreur lors du chargement des statistiques.",
//       error: error.message,
//       code: error.code || "UNKNOWN_ERROR",
//       sqlMessage: error.sqlMessage || null,
//     });
//   }
// });

// ==========================================
// POST /api/fluentia/admin/users/:id/secure-link
// Générer un lien sécurisé pour un utilisateur
// Réservé à Fluentia Admin
// ==========================================

router.post("/users/:id/secure-link", async (req, res) => {
  try {
    const userId = Number(req.params.id);

    if (!Number.isSafeInteger(userId) || userId <= 0) {
      return res.status(400).json({
        success: false,
        message: "Identifiant utilisateur invalide.",
      });
    }

    const [users] = await db.query(
      "SELECT id FROM users WHERE id = ? LIMIT 1",
      [userId]
    );

    if (!users.length) {
      return res.status(404).json({
        success: false,
        message: "Utilisateur introuvable.",
      });
    }

    const generatedLink = generateFluentiaLink(userId);

    return res.status(200).json({
      success: true,
      message: "Lien sécurisé généré avec succès.",
      secureLink: generatedLink.url,
      expiresIn: 86400,
    });

  } catch (error) {
    console.error(
      "[Fluentia Admin Secure Link] Error:",
      error
    );

    return res.status(500).json({
      success: false,
      message: "Impossible de générer le lien sécurisé.",
    });
  }
});

 // ==========================================
 // GET /api/fluentia/admin/users
 // Récupérer la liste des utilisateurs
 // ==========================================
 router.get("/users", async (req, res) => {
  try {
    const [users] = await db.query("SELECT * FROM users");

    return res.status(200).json({
      success: true,
      users,
    });
  } catch (error) {
    console.error("[Fluentia Admin Users] Erreur SQL :", error);

    return res.status(500).json({
      success: false,
      message: "Impossible de récupérer les utilisateurs.",
      error: error.message,
      code: error.code || "UNKNOWN_ERROR",
    });
  }
});

router.get("/stats", async (req, res) => {
  try {
    const getCount = async (sql, params = []) => {
      const [rows] = await db.query(sql, params);
      return Number(rows[0]?.total ?? 0);
    };

    // =================================================
    // GLOBAL COUNTS
    // =================================================

    const users = await getCount(
      "SELECT COUNT(*) AS total FROM users"
    );

    const lessons = await getCount(
      "SELECT COUNT(*) AS total FROM lessons"
    );

    const exercises = await getCount(
      "SELECT COUNT(*) AS total FROM exercises"
    );

    // =================================================
    // LESSONS BY SECTION
    // =================================================

    const lessonSections = [
      "Vocabulary",
      "Grammar",
      "Listening",
      "Speaking",
      "Reading",
    ];

    const lessonSectionStats = {};

    for (const section of lessonSections) {
      lessonSectionStats[section.toLowerCase()] =
        await getCount(
          `
          SELECT COUNT(*) AS total
          FROM lessons
          WHERE section = ?
          `,
          [section]
        );
    }

    // =================================================
    // EXERCISES BY TYPE
    // =================================================

    const exerciseTypes = [
      "vocabulary",
      "grammar",
      "listening",
      "speaking",
    ];

    const exerciseTypeStats = {};

    for (const type of exerciseTypes) {
      exerciseTypeStats[type] =
        await getCount(
          `
          SELECT COUNT(*) AS total
          FROM exercises
          WHERE LOWER(type) = ?
          `,
          [type]
        );
    }

    // =================================================
    // LESSONS BY LANGUAGE
    // =================================================

    const [lessonsByLanguage] = await db.query(`
      SELECT
        lang.id,
        lang.name,
        lang.code,
        COUNT(l.id) AS total
      FROM languages lang
      LEFT JOIN lessons l
        ON l.language_id = lang.id
      GROUP BY
        lang.id,
        lang.name,
        lang.code
      ORDER BY total DESC, lang.name ASC
    `);

    // =================================================
    // EXERCISES BY LANGUAGE
    // =================================================

    const [exercisesByLanguage] = await db.query(`
      SELECT
        lang.id,
        lang.name,
        lang.code,
        COUNT(e.id) AS total
      FROM languages lang
      LEFT JOIN exercises e
        ON e.language_id = lang.id
      GROUP BY
        lang.id,
        lang.name,
        lang.code
      ORDER BY total DESC, lang.name ASC
    `);

    // =================================================
    // LESSONS BY LEVEL
    // =================================================

    const [lessonsByLevel] = await db.query(`
      SELECT
        lev.id,
        lev.code,
        lev.name,
        lang.name AS language_name,
        COUNT(l.id) AS total
      FROM levels lev
      INNER JOIN languages lang
        ON lang.id = lev.language_id
      LEFT JOIN lessons l
        ON l.level_id = lev.id
      GROUP BY
        lev.id,
        lev.code,
        lev.name,
        lang.name
      ORDER BY
        lang.name ASC,
        lev.id ASC
    `);

    // =================================================
    // EXERCISES BY LEVEL
    // =================================================

    const [exercisesByLevel] = await db.query(`
      SELECT
        lev.id,
        lev.code,
        lev.name,
        lang.name AS language_name,
        COUNT(e.id) AS total
      FROM levels lev
      INNER JOIN languages lang
        ON lang.id = lev.language_id
      LEFT JOIN exercises e
        ON e.level_id = lev.id
      GROUP BY
        lev.id,
        lev.code,
        lev.name,
        lang.name
      ORDER BY
        lang.name ASC,
        lev.id ASC
    `);

    // =================================================
    // LESSONS BY LANGUAGE + SECTION
    // =================================================

    const [lessonsByLanguageSection] = await db.query(`
      SELECT
        lang.name AS language_name,
        lang.code AS language_code,
        l.section,
        COUNT(*) AS total
      FROM lessons l
      INNER JOIN languages lang
        ON lang.id = l.language_id
      GROUP BY
        lang.id,
        lang.name,
        lang.code,
        l.section
      ORDER BY
        lang.name ASC,
        l.section ASC
    `);

    // =================================================
    // EXERCISES BY LANGUAGE + TYPE
    // =================================================

    const [exercisesByLanguageType] = await db.query(`
      SELECT
        lang.name AS language_name,
        lang.code AS language_code,
        e.type,
        COUNT(*) AS total
      FROM exercises e
      INNER JOIN languages lang
        ON lang.id = e.language_id
      GROUP BY
        lang.id,
        lang.name,
        lang.code,
        e.type
      ORDER BY
        lang.name ASC,
        e.type ASC
    `);

    // =================================================
    // RESPONSE
    // =================================================

    return res.status(200).json({
      success: true,

      stats: {
        // Global
        users,
        lessons,
        exercises,

        // Lessons
        vocabulary: lessonSectionStats.vocabulary || 0,
        grammar: lessonSectionStats.grammar || 0,
        listening: lessonSectionStats.listening || 0,
        speaking: lessonSectionStats.speaking || 0,
        reading: lessonSectionStats.reading || 0,

        lessonSections: lessonSectionStats,

        // Exercises
        exerciseVocabulary:
          exerciseTypeStats.vocabulary || 0,

        exerciseGrammar:
          exerciseTypeStats.grammar || 0,

        exerciseListening:
          exerciseTypeStats.listening || 0,

        exerciseSpeaking:
          exerciseTypeStats.speaking || 0,

        exerciseTypes: exerciseTypeStats,

        // Language
        lessonsByLanguage,

        exercisesByLanguage,

        // Level
        lessonsByLevel,

        exercisesByLevel,

        // Combined
        lessonsByLanguageSection,

        exercisesByLanguageType,
      },
    });
  } catch (error) {
    console.error(
      "[Fluentia Admin Stats] Erreur SQL :",
      error
    );

    console.error(
      "[Fluentia Admin Stats] Code :",
      error.code
    );

    console.error(
      "[Fluentia Admin Stats] Message :",
      error.message
    );

    return res.status(500).json({
      success: false,
      message:
        "Impossible de récupérer les statistiques Fluentia.",
      error: error.message,
      code: error.code || "UNKNOWN_ERROR",
      sqlMessage: error.sqlMessage || null,
    });
  }
});

module.exports = router;
