// fluentiaExercices.js:
const express = require("express");
const multer = require("multer");
const path = require("path");

const fluentiaDb = require("../config/fluentiaDb");
const verifyToken = require("../middleware/authMiddleware");

const router = express.Router();

// =====================================================
// MULTER
// =====================================================

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(
      null,
      path.join(
        __dirname,
        "../uploads/fluentia/audio"
      )
    );
  },

  filename: (req, file, cb) => {
    const ext = path.extname(file.originalname);

    const name =
      path
        .basename(file.originalname, ext)
        .replace(/[^a-zA-Z0-9_-]/g, "_") +
      "_" +
      Date.now() +
      ext;

    cb(null, name);
  },
});

const upload = multer({
  storage,
  limits: {
    fileSize: 50 * 1024 * 1024,
  },
});

// =====================================================
// GET EXERCISES
// =====================================================

router.get("/", verifyToken, async (req, res) => {
  const {
    language_id,
    level_id,
    language,
    level,
    type,
    search,
  } = req.query;

  let sql = `
    SELECT
      e.id,
      e.language_id,
      e.level_id,
      e.type,
      e.question,
      e.sentence,
      e.audio_url,
      e.is_active,
      e.created_at,
      e.updated_at,

      lang.name AS language_name,
      lang.code AS language_code,

      lev.code AS level_code,
      lev.name AS level_name

    FROM exercises e

    INNER JOIN languages lang
      ON lang.id = e.language_id

    INNER JOIN levels lev
      ON lev.id = e.level_id

    WHERE 1 = 1
  `;

  const params = [];

  if (language_id) {
    sql += " AND e.language_id = ?";
    params.push(language_id);
  }

  if (language) {

    sql += `
      AND LOWER(lang.name) = LOWER(?)
    `;

    params.push(
      language.trim()
    );

  }

  if (level_id) {
    sql += " AND e.level_id = ?";
    params.push(level_id);
  }

  if (level) {

    sql += `
      AND LOWER(lev.code) = LOWER(?)
    `;

    params.push(
      level.trim()
    );

  }

  if (type) {
    sql += " AND e.type = ?";
    params.push(type);
  }

  if (search && search.trim()) {

    const searchValue =
      `%${search.trim().toLowerCase()}%`;

    sql += `
      AND (
        LOWER(COALESCE(e.question, '')) LIKE ?
        OR LOWER(COALESCE(e.sentence, '')) LIKE ?
      )
    `;

    params.push(
      searchValue,
      searchValue
    );

  }

  sql += " ORDER BY e.created_at DESC, e.id DESC";

  try {
    const [exercises] =
      await fluentiaDb
        .promise()
        .query(sql, params);

    for (const exercise of exercises) {
      const [questions] =
        await fluentiaDb
          .promise()
          .query(
            `
              SELECT
                q.id,
                q.question,
                q.question_order
              FROM exercise_questions q
              WHERE q.exercise_id = ?
              ORDER BY q.question_order ASC
            `,
            [exercise.id]
          );

      for (const question of questions) {
        const [options] =
          await fluentiaDb
            .promise()
            .query(
              `
                SELECT
                  id,
                  option_text,
                  is_correct,
                  option_order
                FROM exercise_options
                WHERE question_id = ?
                ORDER BY option_order ASC
              `,
              [question.id]
            );

        question.options = options;
      }

      exercise.questions = questions;
    }

    res.json({
      success: true,
      exercises,
    });
  } catch (error) {
    console.error(
      "❌ GET exercises :",
      error
    );

    res.status(500).json({
      success: false,
      message: "Erreur récupération des exercices.",
    });
  }
});

// =====================================================
// CREATE EXERCISE
// =====================================================

router.post(
  "/",
  upload.single("audio"),
  async (req, res) => {
    const {
      language_id,
      level_id,
      type,
      question,
      sentence,
      answers,
      correct_answer,
    } = req.body;

    const allowedTypes = [
      "vocabulary",
      "grammar",
      "listening",
      "speaking",
    ];

    if (!language_id || !level_id) {
      return res.status(400).json({
        success: false,
        message:
          "La langue et le niveau sont obligatoires.",
      });
    }

    if (!allowedTypes.includes(type)) {
      return res.status(400).json({
        success: false,
        message: "Type d'exercice invalide.",
      });
    }

    try {
      // =====================================================
      // Verify LANGUAGE + LEVEL
      // =====================================================

      const languageMap = {
        english: "en",
        en: "en",

        french: "fr",
        fr: "fr",

        spanish: "es",
        es: "es",

        chinese: "zh",
        zh: "zh",
      };

      // Valeur envoyée par le frontend :
      // english / french / spanish / chinese
      // ou éventuellement en / fr / es / zh

      const normalizedLanguage =
        String(language_id || "")
          .trim()
          .toLowerCase();

      const languageCode =
        languageMap[normalizedLanguage];

      if (!languageCode) {
        return res.status(400).json({
          success: false,
          message: "Langue Fluentia invalide.",
        });
      }

      // -----------------------------------------------------
      // Récupérer le vrai ID MySQL de la langue
      // -----------------------------------------------------

       // -----------------------------------------------------
      // RÉCUPÉRER OU CRÉER AUTOMATIQUEMENT LA LANGUE
      // -----------------------------------------------------

      const languageDefinitions = {
        en: {
          name: "English",
          native_name: "American English",
          flag: "🇺🇸",
          description:
            "Improve your English through practical and interactive lessons.",
        },

        fr: {
          name: "French",
          native_name: "Français",
          flag: "🇫🇷",
          description:
            "Learn French naturally with vocabulary and conversations.",
        },

        es: {
          name: "Spanish",
          native_name: "Español",
          flag: "🇪🇸",
          description:
            "Speak Spanish with confidence through practical lessons.",
        },

        zh: {
          name: "Chinese",
          native_name: "中文",
          flag: "🇨🇳",
          description:
            "Discover Mandarin and HSK vocabulary.",
        },
      };

      const selectedLanguage =
        languageDefinitions[languageCode];

      if (!selectedLanguage) {
        return res.status(400).json({
          success: false,
          message: "Langue Fluentia invalide.",
        });
      }

      const [languageRows] =
        await fluentiaDb
          .promise()
          .query(
            `
              SELECT id
              FROM languages
              WHERE code = ?
              LIMIT 1
            `,
            [languageCode]
          );

      let dbLanguageId;

      if (languageRows.length > 0) {
        // La langue existe déjà : réutiliser son ID.
        dbLanguageId = languageRows[0].id;

        // Réactiver la langue si elle était inactive.
        await fluentiaDb
          .promise()
          .query(
            `
              UPDATE languages
              SET is_active = 1
              WHERE id = ?
            `,
            [dbLanguageId]
          );
      } else {
        // La langue n'existe pas : la créer.
        const [insertLanguageResult] =
          await fluentiaDb
            .promise()
            .query(
              `
                INSERT INTO languages (
                  name,
                  code,
                  native_name,
                  flag,
                  description,
                  is_active
                )
                VALUES (?, ?, ?, ?, ?, 1)
              `,
              [
                selectedLanguage.name,
                languageCode,
                selectedLanguage.native_name,
                selectedLanguage.flag,
                selectedLanguage.description,
              ]
            );

        dbLanguageId =
          insertLanguageResult.insertId;
      }

      // dbLanguageId contient maintenant le véritable ID MySQL.
// -----------------------------------------------------
// Récupérer ou créer automatiquement le niveau Fluentia
// -----------------------------------------------------

let normalizedLevel =
  String(level_id || "")
    .trim()
    .toUpperCase();

// Supporte aussi : HSK 1 -> HSK1
normalizedLevel =
  normalizedLevel.replace(/\s+/g, "");

// -----------------------------------------------------
// Niveaux statiques Fluentia
// -----------------------------------------------------

const FLUENTIA_LEVELS = {
  en: [
    "A1",
    "A2",
    "B1",
    "B2",
    "C1",
    "C2",
  ],

  fr: [
    "A1",
    "A2",
    "B1",
    "B2",
    "C1",
    "C2",
  ],

  es: [
    "A1",
    "A2",
    "B1",
    "B2",
    "C1",
    "C2",
  ],

  zh: [
    "HSK1",
    "HSK2",
    "HSK3",
    "HSK4",
    "HSK5",
    "HSK6",
  ],
};

// -----------------------------------------------------
// Vérifier que le niveau appartient bien à la langue
// -----------------------------------------------------

const allowedLevels =
  FLUENTIA_LEVELS[languageCode] || [];

if (!allowedLevels.includes(normalizedLevel)) {
  return res.status(400).json({
    success: false,
    message:
      "Le niveau sélectionné ne correspond pas à la langue.",
  });
}

// -----------------------------------------------------
// Chercher le niveau dans MySQL
// -----------------------------------------------------

let [levelRows] =
  await fluentiaDb
    .promise()
    .query(
      `
        SELECT id
        FROM levels
        WHERE code = ?
          AND language_id = ?
        LIMIT 1
      `,
      [
        normalizedLevel,
        dbLanguageId,
      ]
    );

    // -----------------------------------------------------
    // Si le niveau n'existe pas encore,
    // le créer automatiquement
    // -----------------------------------------------------

    if (!levelRows.length) {
      const levelNameMap = {
        A1: "Beginner",
        A2: "Elementary",
        B1: "Intermediate",
        B2: "Upper intermediate",
        C1: "Advanced",
        C2: "Proficient",

        HSK1: "Beginner",
        HSK2: "Elementary",
        HSK3: "Intermediate",
        HSK4: "Upper intermediate",
        HSK5: "Advanced",
        HSK6: "Proficient",
      };

      const levelName =
        levelNameMap[normalizedLevel] ||
        normalizedLevel;

      const [insertLevelResult] =
        await fluentiaDb
          .promise()
          .query(
            `
              INSERT INTO levels (
                language_id,
                code,
                name,
                is_active
              )
              VALUES (?, ?, ?, 1)
            `,
            [
              dbLanguageId,
              normalizedLevel,
              levelName,
            ]
          );

      levelRows = [
        {
          id: insertLevelResult.insertId,
        },
      ];
    }

    // -----------------------------------------------------
    // ID réel du niveau MySQL
    // -----------------------------------------------------

    const dbLevelId = levelRows[0].id;

      // =================================================
      // AUDIO
      // =================================================

      const audioUrl = req.file
        ? `/uploads/fluentia/audio/${req.file.filename}`
        : null;

      // =================================================
      // TRANSACTION
      // =================================================

      const connection =
        await fluentiaDb
          .promise()
          .getConnection();

      try {
        await connection.beginTransaction();

        // -----------------------------------------------
        // INSERT EXERCISE
        // -----------------------------------------------

        const [exerciseResult] =
          await connection.query(
            `
              INSERT INTO exercises (
                language_id,
                level_id,
                type,
                question,
                sentence,
                audio_url,
                is_active
              )
              VALUES (?, ?, ?, ?, ?, ?, 1)
            `,
            [
              dbLanguageId,
              dbLevelId,
              type,
              question || null,
              sentence || null,
              audioUrl,
            ]
          );

        const exerciseId =
          exerciseResult.insertId;

        // -----------------------------------------------
        // QUESTION BASED
        // -----------------------------------------------

        if (
          type === "vocabulary" ||
          type === "grammar" ||
          type === "listening"
        ) {
          if (!question) {
            throw new Error(
              "La question est obligatoire."
            );
          }

          let parsedAnswers = [];

          try {
            parsedAnswers =
              typeof answers === "string"
                ? JSON.parse(answers)
                : Array.isArray(answers)
                ? answers
                : [];
          } catch {
            parsedAnswers = [];
          }

          parsedAnswers =
            parsedAnswers.filter(
              (answer) =>
                typeof answer === "string" &&
                answer.trim() !== ""
            );

          if (!parsedAnswers.length) {
            throw new Error(
              "Au moins une réponse est obligatoire."
            );
          }

          if (!correct_answer) {
            throw new Error(
              "La bonne réponse est obligatoire."
            );
          }

          const [questionResult] =
            await connection.query(
              `
                INSERT INTO exercise_questions (
                  exercise_id,
                  question,
                  question_order
                )
                VALUES (?, ?, 1)
              `,
              [
                exerciseId,
                question,
              ]
            );

          const questionId =
            questionResult.insertId;

          for (
            let i = 0;
            i < parsedAnswers.length;
            i++
          ) {
            const option =
              parsedAnswers[i];

            await connection.query(
              `
                INSERT INTO exercise_options (
                  question_id,
                  option_text,
                  is_correct,
                  option_order
                )
                VALUES (?, ?, ?, ?)
              `,
              [
                questionId,
                option,
                option === correct_answer
                  ? 1
                  : 0,
                i + 1,
              ]
            );
          }
        }

        // -----------------------------------------------
        // SPEAKING
        // -----------------------------------------------

        if (type === "speaking") {
          if (!sentence) {
            throw new Error(
              "La phrase de speaking est obligatoire."
            );
          }
        }

        await connection.commit();

        res.status(201).json({
          success: true,
          message:
            "Exercice créé avec succès.",
          exercise_id: exerciseId,
        });
      } catch (transactionError) {
        await connection.rollback();

        throw transactionError;
      } finally {
        connection.release();
      }
    } catch (error) {
      console.error(
        "❌ Création exercice :",
        error
      );

      res.status(500).json({
        success: false,
        message:
          error.message ||
          "Erreur lors de la création de l'exercice.",
      });
    }
  }
);

// =====================================================
// UPDATE EXERCISE
// PUT /api/fluentia/exercises/:id
// =====================================================

router.put(
  "/:id",
  upload.single("audio"),
  async (req, res) => {
    const { id } = req.params;

    const {
      language_id,
      level_id,
      type,
      question,
      sentence,
      answers,
      correct_answer,
    } = req.body;

    const allowedTypes = [
      "vocabulary",
      "grammar",
      "listening",
      "speaking",
    ];

    if (!language_id || !level_id) {
      return res.status(400).json({
        success: false,
        message:
          "La langue et le niveau sont obligatoires.",
      });
    }

    if (!allowedTypes.includes(type)) {
      return res.status(400).json({
        success: false,
        message:
          "Type d'exercice invalide.",
      });
    }

    try {
      // =================================================
// VERIFY + NORMALIZE LANGUAGE AND LEVEL (UPDATE)
// =================================================

const rawLanguage = String(language_id || "")
.trim()
.toLowerCase();

const languageMap = {
english: "en",
"english (us)": "en",
"american english": "en",
en: "en",

french: "fr",
français: "fr",
fr: "fr",

spanish: "es",
español: "es",
es: "es",

chinese: "zh",
中文: "zh",
zh: "zh",
};

const languageCode =
languageMap[rawLanguage] || rawLanguage;

let languageRows;

// La langue peut être un ID MySQL ou un code (en, fr, es, zh).
if (/^\d+$/.test(rawLanguage)) {
[languageRows] = await fluentiaDb
    .promise()
    .query(
    `SELECT id, code FROM languages WHERE id = ? LIMIT 1`,
    [Number(rawLanguage)]
    );
} else {
[languageRows] = await fluentiaDb
    .promise()
    .query(
    `SELECT id, code
        FROM languages
        WHERE LOWER(code) = ?
        LIMIT 1`,
    [languageCode]
    );
}

if (!languageRows.length) {
return res.status(400).json({
    success: false,
    message: "Langue introuvable dans la base de données.",
});
}

const dbLanguageId = Number(languageRows[0].id);
const dbLanguageCode = String(
languageRows[0].code
).trim().toLowerCase();

const FLUENTIA_LEVELS = {
en: ["A1", "A2", "B1", "B2", "C1", "C2"],
fr: ["A1", "A2", "B1", "B2", "C1", "C2"],
es: ["A1", "A2", "B1", "B2", "C1", "C2"],
zh: ["HSK1", "HSK2", "HSK3", "HSK4", "HSK5", "HSK6"],
};

const levelNameMap = {
A1: "Beginner",
A2: "Elementary",
B1: "Intermediate",
B2: "Upper intermediate",
C1: "Advanced",
C2: "Proficient",
HSK1: "Beginner",
HSK2: "Elementary",
HSK3: "Intermediate",
HSK4: "Upper intermediate",
HSK5: "Advanced",
HSK6: "Proficient",
};

const rawLevel = String(level_id || "")
.trim()
.toUpperCase()
.replace(/\s+/g, "");

let normalizedLevel = rawLevel;
let dbLevelId = null;

// Si le formulaire envoie un ID numérique,
// récupérer d'abord le code du niveau correspondant.
if (/^\d+$/.test(rawLevel)) {
const [selectedLevelRows] = await fluentiaDb
    .promise()
    .query(
    `SELECT id, code, language_id
        FROM levels
        WHERE id = ?
        LIMIT 1`,
    [Number(rawLevel)]
    );

if (!selectedLevelRows.length) {
    return res.status(400).json({
    success: false,
    message: "Niveau introuvable dans la base de données.",
    });
}

const selectedLevel = selectedLevelRows[0];

normalizedLevel = String(selectedLevel.code)
    .trim()
    .toUpperCase()
    .replace(/\s+/g, "");

// Si le niveau appartient déjà à la langue sélectionnée,
// conserver son ID.
if (
    Number(selectedLevel.language_id) === dbLanguageId
) {
    dbLevelId = Number(selectedLevel.id);
}
}

// Vérifier que le code de niveau est autorisé pour la langue.
const allowedLevels =
FLUENTIA_LEVELS[dbLanguageCode] || [];

if (!allowedLevels.includes(normalizedLevel)) {
return res.status(400).json({
    success: false,
    message:
    `Le niveau ${normalizedLevel} ne correspond pas à la langue sélectionnée.`,
});
}

// Si le niveau appartient à une autre langue,
// chercher le niveau équivalent pour la langue choisie.
if (dbLevelId === null) {
const [matchingLevels] = await fluentiaDb
    .promise()
    .query(
    `SELECT id
        FROM levels
        WHERE UPPER(REPLACE(code, ' ', '')) = ?
        AND language_id = ?
        LIMIT 1`,
    [normalizedLevel, dbLanguageId]
    );

if (matchingLevels.length) {
    dbLevelId = Number(matchingLevels[0].id);
}
}

// Créer le niveau s'il n'existe pas pour cette langue.
if (dbLevelId === null) {
const [insertLevelResult] = await fluentiaDb
    .promise()
    .query(
    `INSERT INTO levels (
        language_id,
        code,
        name,
        is_active
    )
    VALUES (?, ?, ?, 1)`,
    [
        dbLanguageId,
        normalizedLevel,
        levelNameMap[normalizedLevel] || normalizedLevel,
    ]
    );

dbLevelId = Number(insertLevelResult.insertId);
}


      // =================================================
      // GET EXISTING EXERCISE
      // =================================================

      const [existingRows] =
        await fluentiaDb
          .promise()
          .query(
            `
              SELECT
                id,
                audio_url
              FROM exercises
              WHERE id = ?
              LIMIT 1
            `,
            [id]
          );

      if (!existingRows.length) {
        return res.status(404).json({
          success: false,
          message:
            "Exercice introuvable.",
        });
      }

      const existingExercise =
        existingRows[0];

      // =================================================
      // AUDIO
      // =================================================

      const audioUrl = req.file
        ? `/uploads/fluentia/audio/${req.file.filename}`
        : existingExercise.audio_url;

      // =================================================
      // PARSE ANSWERS
      // =================================================

      let parsedAnswers = [];

      if (
        type === "vocabulary" ||
        type === "grammar" ||
        type === "listening"
      ) {
        try {
          parsedAnswers =
            typeof answers === "string"
              ? JSON.parse(answers)
              : Array.isArray(answers)
              ? answers
              : [];
        } catch {
          parsedAnswers = [];
        }

        parsedAnswers =
          parsedAnswers.filter(
            (answer) =>
              typeof answer === "string" &&
              answer.trim() !== ""
          );

        if (!question) {
          return res.status(400).json({
            success: false,
            message:
              "La question est obligatoire.",
          });
        }

        if (!parsedAnswers.length) {
          return res.status(400).json({
            success: false,
            message:
              "Au moins une réponse est obligatoire.",
          });
        }

        if (!correct_answer) {
          return res.status(400).json({
            success: false,
            message:
              "La bonne réponse est obligatoire.",
          });
        }

        if (
          !parsedAnswers.includes(
            correct_answer
          )
        ) {
          return res.status(400).json({
            success: false,
            message:
              "La bonne réponse doit faire partie des réponses.",
          });
        }
      }

      // =================================================
      // TRANSACTION
      // =================================================

      const connection =
        await fluentiaDb
          .promise()
          .getConnection();

      try {
        await connection.beginTransaction();

        // =================================================
        // UPDATE EXERCISE
        // =================================================

        await connection.query(
          `
            UPDATE exercises
            SET
              language_id = ?,
              level_id = ?,
              type = ?,
              question = ?,
              sentence = ?,
              audio_url = ?
            WHERE id = ?
          `,
          [
            dbLanguageId,
            dbLevelId,
            type,
            question || null,
            sentence || null,
            audioUrl,
            id,
          ]
        );

        // =================================================
        // QUESTION BASED
        // =================================================

        if (
          type === "vocabulary" ||
          type === "grammar" ||
          type === "listening"
        ) {
          const [questionRows] =
            await connection.query(
              `
                SELECT id
                FROM exercise_questions
                WHERE exercise_id = ?
                ORDER BY question_order ASC
                LIMIT 1
              `,
              [id]
            );

          let questionId;

          if (questionRows.length) {
            questionId =
              questionRows[0].id;

            await connection.query(
              `
                UPDATE exercise_questions
                SET
                  question = ?,
                  question_order = 1
                WHERE id = ?
              `,
              [
                question,
                questionId,
              ]
            );

            await connection.query(
              `
                DELETE FROM exercise_options
                WHERE question_id = ?
              `,
              [questionId]
            );
          } else {
            const [questionResult] =
              await connection.query(
                `
                  INSERT INTO exercise_questions (
                    exercise_id,
                    question,
                    question_order
                  )
                  VALUES (?, ?, 1)
                `,
                [
                  id,
                  question,
                ]
              );

            questionId =
              questionResult.insertId;
          }

          // =================================================
          // INSERT NEW OPTIONS
          // =================================================

          for (
            let i = 0;
            i < parsedAnswers.length;
            i++
          ) {
            await connection.query(
              `
                INSERT INTO exercise_options (
                  question_id,
                  option_text,
                  is_correct,
                  option_order
                )
                VALUES (?, ?, ?, ?)
              `,
              [
                questionId,
                parsedAnswers[i],
                parsedAnswers[i] ===
                  correct_answer
                  ? 1
                  : 0,
                i + 1,
              ]
            );
          }
        }

        // =================================================
        // SPEAKING
        // =================================================

        if (type === "speaking") {
          if (!sentence) {
            throw new Error(
              "La phrase de speaking est obligatoire."
            );
          }
        }

        await connection.commit();

        return res.json({
          success: true,
          message:
            "Exercice modifié avec succès.",
          exercise_id: id,
        });
      } catch (transactionError) {
        await connection.rollback();
        throw transactionError;
      } finally {
        connection.release();
      }
    } catch (error) {
      console.error(
        "❌ UPDATE exercise :",
        error
      );

      return res.status(500).json({
        success: false,
        message:
          error.message ||
          "Erreur lors de la modification de l'exercice.",
      });
    }
  }
);

// =====================================================
// DELETE EXERCISE
// =====================================================

router.delete("/:id", async (req, res) => {
  const { id } = req.params;

  try {
    const [result] =
      await fluentiaDb
        .promise()
        .query(
          `
            DELETE FROM exercises
            WHERE id = ?
          `,
          [id]
        );

    if (!result.affectedRows) {
      return res.status(404).json({
        success: false,
        message: "Exercice introuvable.",
      });
    }

    res.json({
      success: true,
      message: "Exercice supprimé.",
    });
  } catch (error) {
    console.error(
      "❌ DELETE exercise :",
      error
    );

    res.status(500).json({
      success: false,
      message: "Erreur suppression exercice.",
    });
  }
});

module.exports = router;