const express = require("express");

const router = express.Router();

const fluentiaDb = require("../config/fluentiaDb");

// ======================================================
// GET ALL LESSONS
// ======================================================
// Exemple :
// GET /api/fluentia/lessons
//
// Filtres possibles :
// ?languageId=1
// ?levelId=1
// ?section=Vocabulary
//
// Exemple complet :
// /api/fluentia/lessons?languageId=1&levelId=1&section=Vocabulary
// ======================================================

router.get("/", (req, res) => {
    const { languageId, levelId, levelCode, section } = req.query;

    let sql = `
        SELECT
            lessons.id,
            lessons.language_id,
            lessons.level_id,
            languages.name AS language_name,
            languages.native_name,
            levels.code AS level_code,
            levels.name AS level_name,
            lessons.section,
            lessons.title,
            lessons.description,
            lessons.content,
            lessons.image_url,
            lessons.audio_url,
            lessons.lesson_order,
            lessons.is_active,
            lessons.created_at,
            lessons.updated_at

        FROM lessons

        INNER JOIN languages
            ON lessons.language_id = languages.id

        INNER JOIN levels
            ON lessons.level_id = levels.id

        WHERE lessons.is_active = 1
    `;

    const params = [];

    // Filtrer par langue
    if (languageId) {
        sql += ` AND lessons.language_id = ?`;
        params.push(languageId);
    }

    // Filtrer par niveau
    if (levelId) {
        sql += ` AND lessons.level_id = ?`;
        params.push(levelId);
    }

    if (levelCode) {
        sql += ` AND levels.code = ?`;
        params.push(levelCode);
    }

    // Filtrer par section
    if (section) {
        const allowedSections = [
            "Vocabulary",
            "Grammar",
            "Listening",
            "Speaking",
            "Reading"
        ];

        if (!allowedSections.includes(section)) {
            return res.status(400).json({
                success: false,
                message: "Section invalide."
            });
        }

        sql += ` AND lessons.section = ?`;
        params.push(section);
    }

    sql += `
        ORDER BY
            lessons.lesson_order ASC,
            lessons.id ASC
    `;

    fluentiaDb.query(sql, params, (err, results) => {
        if (err) {
            console.error(
                "❌ Erreur récupération lessons :",
                err
            );

            return res.status(500).json({
                success: false,
                message: "Erreur serveur lors de la récupération des leçons."
            });
        }

        return res.status(200).json({
            success: true,
            count: results.length,
            lessons: results
        });
    });
});


// ======================================================
// GET ONE LESSON
// ======================================================
// Exemple :
// GET /api/fluentia/lessons/1
// ======================================================

router.get("/:id", (req, res) => {
    const lessonId = req.params.id;

    const sql = `
        SELECT
            lessons.id,
            lessons.language_id,
            lessons.level_id,
            languages.name AS language_name,
            languages.native_name,
            levels.code AS level_code,
            levels.name AS level_name,
            lessons.section,
            lessons.title,
            lessons.description,
            lessons.content,
            lessons.image_url,
            lessons.audio_url,
            lessons.lesson_order,
            lessons.is_active,
            lessons.created_at,
            lessons.updated_at

        FROM lessons

        INNER JOIN languages
            ON lessons.language_id = languages.id

        INNER JOIN levels
            ON lessons.level_id = levels.id

        WHERE lessons.id = ?
        AND lessons.is_active = 1
    `;

    fluentiaDb.query(
        sql,
        [lessonId],
        (err, results) => {

            if (err) {
                console.error(
                    "❌ Erreur récupération lesson :",
                    err
                );

                return res.status(500).json({
                    success: false,
                    message: "Erreur serveur."
                });
            }

            if (results.length === 0) {
                return res.status(404).json({
                    success: false,
                    message: "Leçon introuvable."
                });
            }

            return res.status(200).json({
                success: true,
                lesson: results[0]
            });
        }
    );
});


module.exports = router;