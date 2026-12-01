// fluentiaLearning.js:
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
    if (file.fieldname === "image") {
      cb(null, path.join(__dirname, "../uploads/fluentia/images"));
      return;
    }

    if (file.fieldname === "audio") {
      cb(null, path.join(__dirname, "../uploads/fluentia/audio"));
      return;
    }

    cb(null, path.join(__dirname, "../uploads/fluentia"));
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
// GET LANGUAGES
// =====================================================

router.get("/languages", (req, res) => {
  const sql = `
    SELECT
      id,
      name,
      code,
      native_name,
      flag,
      description,
      is_active
    FROM languages
    WHERE is_active = 1
    ORDER BY id ASC
  `;

  fluentiaDb.query(sql, (err, rows) => {
    if (err) {
      console.error("❌ GET languages :", err);

      return res.status(500).json({
        success: false,
        message: "Erreur récupération des langues.",
      });
    }

    res.json({
      success: true,
      languages: rows,
    });
  });
});

// =====================================================
// GET LEVELS BY LANGUAGE
// =====================================================

router.get("/levels/:languageId", (req, res) => {
  const { languageId } = req.params;

  if (!languageId || Number.isNaN(Number(languageId))) {
    return res.status(400).json({
      success: false,
      message: "languageId invalide.",
    });
  }

  const sql = `
    SELECT
      id,
      language_id,
      code,
      name,
      description,
      level_order,
      is_active
    FROM levels
    WHERE language_id = ?
      AND is_active = 1
    ORDER BY level_order ASC, id ASC
  `;

  fluentiaDb.query(
    sql,
    [languageId],
    (err, rows) => {
      if (err) {
        console.error("❌ GET levels :", err);

        return res.status(500).json({
          success: false,
          message: "Erreur récupération des niveaux.",
        });
      }

      res.json({
        success: true,
        levels: rows,
      });
    }
  );
});

// =====================================================
// GET LESSONS
// =====================================================

router.get("/lessons", verifyToken, (req, res) => {
  const {
    language_id,
    level_id,
    language,
    level,
    section,
    search,
  } = req.query;

  let sql = `
    SELECT
      l.id,
      l.language_id,
      l.level_id,
      l.section,
      l.title,
      l.description,
      l.content,
      l.image_url,

      /* ================================
         LISTENING AUDIO
      ================================= */

      COALESCE(
        l.audio_url,
        li.audio_url
      ) AS audio_url,

      li.transcript AS transcript,

      l.is_active,
      l.created_at,
      l.updated_at,

      /* ================================
         LANGUAGE
      ================================= */

      lang.name AS language_name,
      lang.code AS language_code,

      /* ================================
         LEVEL
      ================================= */

      lev.code AS level_code,
      lev.name AS level_name,

      /* ================================
         VOCABULARY DATA
      ================================= */

      v.word AS vocabulary_word,
      v.translation AS vocabulary_translation,
      v.pronunciation,
      v.phonetic,
      v.example_sentence,
      v.image_url AS vocabulary_image_url,
      v.audio_url AS vocabulary_audio_url

    FROM lessons l

    INNER JOIN languages lang
      ON lang.id = l.language_id

    INNER JOIN levels lev
      ON lev.id = l.level_id

    LEFT JOIN vocabulary v
      ON v.lesson_id = l.id

    LEFT JOIN listening li
      ON li.lesson_id = l.id

    WHERE 1 = 1
  `;

  const params = [];

  // =====================================================
  // FILTER : LANGUAGE ID
  // =====================================================

  if (language_id) {
    sql += " AND l.language_id = ?";
    params.push(language_id);
  }

  // =====================================================
  // FILTER : LEVEL ID
  // =====================================================

  if (level_id) {
    sql += " AND l.level_id = ?";
    params.push(level_id);
  }

  // =====================================================
  // FILTER : LANGUAGE NAME / CODE
  // Frontend sends: English / French / Spanish / Chinese
  // =====================================================

  if (language) {
    sql += `
      AND (
        LOWER(lang.name) = LOWER(?)
        OR LOWER(lang.code) = LOWER(?)
      )
    `;

    params.push(language, language);
  }

  // =====================================================
  // FILTER : LEVEL CODE
  // Frontend sends: A1 / A2 / B1 / HSK1 / HSK2...
  // =====================================================

  if (level) {
    sql += `
      AND LOWER(lev.code) = LOWER(?)
    `;

    params.push(level);
  }

  // =====================================================
  // FILTER : SECTION
  // =====================================================

  if (section) {
    sql += " AND l.section = ?";
    params.push(section);
  }

  // =====================================================
  // FILTER : SEARCH
  // =====================================================

  if (search) {
    sql += `
      AND (
        LOWER(l.title) LIKE LOWER(?)
        OR LOWER(l.description) LIKE LOWER(?)
        OR LOWER(l.content) LIKE LOWER(?)
        OR LOWER(li.transcript) LIKE LOWER(?)
      )
    `;

    const searchValue = `%${search}%`;

    params.push(
      searchValue,
      searchValue,
      searchValue,
      searchValue
    );
  }

  // =====================================================
  // ORDER
  // =====================================================

  sql += `
    ORDER BY
      l.created_at DESC,
      l.id DESC
  `;

  fluentiaDb.query(
    sql,
    params,
    (err, rows) => {
      if (err) {
        console.error("❌ GET lessons :", err);

        return res.status(500).json({
          success: false,
          message: "Erreur récupération des leçons.",
        });
      }

      res.json({
        success: true,
        lessons: rows,
      });
    }
  );
});

// =====================================================
// GET SINGLE LESSON
// =====================================================

router.get("/lessons/:id", (req, res) => {
  const { id } = req.params;

  const lessonSql = `
    SELECT
      l.*,
      lang.name AS language_name,
      lang.code AS language_code,
      lev.code AS level_code,
      lev.name AS level_name

    FROM lessons l

    INNER JOIN languages lang
      ON lang.id = l.language_id

    INNER JOIN levels lev
      ON lev.id = l.level_id

    WHERE l.id = ?
    LIMIT 1
  `;

  fluentiaDb.query(
    lessonSql,
    [id],
    (err, lessons) => {
      if (err) {
        console.error("❌ GET lesson :", err);

        return res.status(500).json({
          success: false,
          message: "Erreur récupération de la leçon.",
        });
      }

      if (!lessons.length) {
        return res.status(404).json({
          success: false,
          message: "Leçon introuvable.",
        });
      }

      const lesson = lessons[0];

      const result = {
        ...lesson,
        vocabulary: [],
        grammar: [],
        listening: [],
        speaking: [],
        reading: [],
      };

      const queries = [
        {
          key: "vocabulary",
          sql: `
            SELECT *
            FROM vocabulary
            WHERE lesson_id = ?
            ORDER BY id ASC
          `,
        },

        {
          key: "grammar",
          sql: `
            SELECT *
            FROM grammar
            WHERE lesson_id = ?
            ORDER BY id ASC
          `,
        },

        {
          key: "listening",
          sql: `
            SELECT *
            FROM listening
            WHERE lesson_id = ?
            ORDER BY id ASC
          `,
        },

        {
          key: "speaking",
          sql: `
            SELECT *
            FROM speaking
            WHERE lesson_id = ?
            ORDER BY id ASC
          `,
        },

        {
          key: "reading",
          sql: `
            SELECT *
            FROM reading
            WHERE lesson_id = ?
            ORDER BY id ASC
          `,
        },
      ];

      let completed = 0;

      queries.forEach((query) => {
        fluentiaDb.query(
          query.sql,
          [id],
          (queryErr, rows) => {
            if (!queryErr) {
              result[query.key] = rows;
            }

            completed++;

            if (completed === queries.length) {
              res.json({
                success: true,
                lesson: result,
              });
            }
          }
        );
      });
    }
  );
});

// =====================================================
// CREATE LESSON
// =====================================================

router.post(
  "/lessons",
  upload.fields([
    {
      name: "image",
      maxCount: 1,
    },
    {
      name: "audio",
      maxCount: 1,
    },
  ]),
  async (req, res) => {
    const {
      language_id,
      level_id,
      section,
      title,
      description,
      content,
      word,
      translation,
      formul,
      example,
      transcript,
      sentence,
    } = req.body;

    const allowedSections = [
      "Vocabulary",
      "Grammar",
      "Listening",
      "Speaking",
      "Reading",
    ];

    if (!language_id || !level_id) {
      return res.status(400).json({
        success: false,
        message: "La langue et le niveau sont obligatoires.",
      });
    }

    if (!title) {
      return res.status(400).json({
        success: false,
        message: "Le titre est obligatoire.",
      });
    }

    if (!allowedSections.includes(section)) {
      return res.status(400).json({
        success: false,
        message: "Section de leçon invalide.",
      });
    }

    try {
      // -----------------------------------------------
      // LANGUAGE MAPPING
      // -----------------------------------------------

      const languageMap = {
        english: {
          name: "English",
          code: "en",
          native_name: "American English",
          flag: "🇺🇸",
          description:
            "Improve your English through practical and interactive lessons.",
        },

        french: {
          name: "French",
          code: "fr",
          native_name: "Français",
          flag: "🇫🇷",
          description:
            "Learn French naturally with vocabulary and conversations.",
        },

        spanish: {
          name: "Spanish",
          code: "es",
          native_name: "Español",
          flag: "🇪🇸",
          description:
            "Speak Spanish with confidence through practical lessons.",
        },

        chinese: {
          name: "Chinese",
          code: "zh",
          native_name: "中文",
          flag: "🇨🇳",
          description:
            "Discover Mandarin and HSK vocabulary.",
        },
      };

      const selectedLanguage =
        languageMap[String(language_id).toLowerCase()];

      if (!selectedLanguage) {
        return res.status(400).json({
          success: false,
          message: "Langue Fluentia invalide.",
        });
      }

      const [languageRows] = await fluentiaDb
        .promise()
        .query(
          `
            SELECT id
            FROM languages
            WHERE code = ?
            LIMIT 1
          `,
          [selectedLanguage.code]
        );

      let dbLanguageId;

      if (languageRows.length) {
        dbLanguageId = languageRows[0].id;

        await fluentiaDb
          .promise()
          .query(
            `
              UPDATE languages
              SET
                name = ?,
                native_name = ?,
                flag = ?,
                description = ?,
                is_active = 1
              WHERE id = ?
            `,
            [
              selectedLanguage.name,
              selectedLanguage.native_name,
              selectedLanguage.flag,
              selectedLanguage.description,
              dbLanguageId,
            ]
          );
      } else {
        const [result] = await fluentiaDb
          .promise()
          .query(
            `
              INSERT INTO languages
              (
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
              selectedLanguage.code,
              selectedLanguage.native_name,
              selectedLanguage.flag,
              selectedLanguage.description,
            ]
          );

        dbLanguageId = result.insertId;
      }

      const levelDefinitions = {
        A1: {
          name: "A1",
          description: "Beginner",
          order: 1,
        },

        A2: {
          name: "A2",
          description: "Elementary",
          order: 2,
        },

        B1: {
          name: "B1",
          description: "Intermediate",
          order: 3,
        },

        B2: {
          name: "B2",
          description: "Upper Intermediate",
          order: 4,
        },

        C1: {
          name: "C1",
          description: "Advanced",
          order: 5,
        },

        C2: {
          name: "C2",
          description: "Proficient",
          order: 6,
        },

        HSK1: {
          name: "HSK 1",
          description: "Beginner",
          order: 1,
        },

        HSK2: {
          name: "HSK 2",
          description: "Elementary",
          order: 2,
        },

        HSK3: {
          name: "HSK 3",
          description: "Intermediate",
          order: 3,
        },

        HSK4: {
          name: "HSK 4",
          description: "Upper Intermediate",
          order: 4,
        },

        HSK5: {
          name: "HSK 5",
          description: "Advanced",
          order: 5,
        },

        HSK6: {
          name: "HSK 6",
          description: "Advanced",
          order: 6,
        },
      };

      const selectedLevel =
        levelDefinitions[String(level_id)];

      if (!selectedLevel) {
        return res.status(400).json({
          success: false,
          message: "Niveau Fluentia invalide.",
        });
      };

      const [levelRows] = await fluentiaDb
        .promise()
        .query(
          `
            SELECT id
            FROM levels
            WHERE language_id = ?
              AND code = ?
            LIMIT 1
          `,
          [
            dbLanguageId,
            level_id,
          ]
        );

      let dbLevelId;

      if (levelRows.length) {
        dbLevelId = levelRows[0].id;
      } else {
        const [result] = await fluentiaDb
          .promise()
          .query(
            `
              INSERT INTO levels
              (
                language_id,
                code,
                name,
                description,
                level_order,
                is_active
              )
              VALUES (?, ?, ?, ?, ?, 1)
            `,
            [
              dbLanguageId,
              level_id,
              selectedLevel.name,
              selectedLevel.description,
              selectedLevel.order,
            ]
          );

        dbLevelId = result.insertId;
      }

      // -----------------------------------------------
      // Vérifier niveau
      // -----------------------------------------------

      // const [levels] = await fluentiaDb
      //   .promise()
      //   .query(
      //     `
      //       SELECT id
      //       FROM levels
      //       WHERE id = ?
      //         AND language_id = ?
      //         AND is_active = 1
      //       LIMIT 1
      //     `,
      //     [level_id, language_id]
      //   );

      // if (!levels.length) {
      //   return res.status(400).json({
      //     success: false,
      //     message:
      //       "Le niveau sélectionné ne correspond pas à cette langue.",
      //   });
      // }

      // -----------------------------------------------
      // URLs fichiers
      // -----------------------------------------------

      const imageFile =
        req.files?.image?.[0] || null;

      const audioFile =
        req.files?.audio?.[0] || null;

      const imageUrl = imageFile
        ? `/uploads/fluentia/images/${imageFile.filename}`
        : null;

      const audioUrl = audioFile
        ? `/uploads/fluentia/audio/${audioFile.filename}`
        : null;

      // -----------------------------------------------
      // CONTENT
      // -----------------------------------------------

      let lessonContent = content || "";

      if (
        typeof lessonContent === "string" &&
        lessonContent.trim() === ""
      ) {
        lessonContent = "";
      }

      // -----------------------------------------------
      // INSERT LESSON
      // -----------------------------------------------

      const [lessonResult] =
        await fluentiaDb
          .promise()
          .query(
            `
              INSERT INTO lessons (
                language_id,
                level_id,
                section,
                title,
                description,
                content,
                image_url,
                audio_url,
                is_active
              )
              VALUES (?, ?, ?, ?, ?, ?, ?, ?, 1)
            `,
            [
              dbLanguageId,
              dbLevelId,
              section,
              title,
              description || null,
              lessonContent || null,
              imageUrl,
              audioUrl,
            ]
          );

      const lessonId = lessonResult.insertId;

      // -----------------------------------------------
      // VOCABULARY
      // -----------------------------------------------

      if (section === "Vocabulary") {
        if (!word || !translation) {
          throw new Error(
            "Vocabulary : word et translation sont obligatoires."
          );
        }

        let parsedContent = {};

        try {
          parsedContent =
            typeof content === "string"
              ? JSON.parse(content)
              : {};
        } catch {
          parsedContent = {};
        }

        await fluentiaDb
          .promise()
          .query(
            `
              INSERT INTO vocabulary (
                lesson_id,
                word,
                translation,
                pronunciation,
                phonetic,
                example_sentence,
                image_url,
                audio_url
              )
              VALUES (?, ?, ?, ?, ?, ?, ?, ?)
            `,
            [
              lessonId,
              word,
              translation,
              parsedContent.pronunciation || null,
              parsedContent.phonetic || null,
              parsedContent.example_sentence || null,
              imageUrl,
              audioUrl,
            ]
          );
      }

      // -----------------------------------------------
      // GRAMMAR
      // -----------------------------------------------

      if (section === "Grammar") {
        let parsedContent = {};

        try {
          parsedContent =
            typeof content === "string"
              ? JSON.parse(content)
              : {};
        } catch {
          parsedContent = {};
        }

        await fluentiaDb
          .promise()
          .query(
            `
              INSERT INTO grammar (
                lesson_id,
                rule_title,
                explanation,
                formul,
                example
              )
              VALUES (?, ?, ?, ?, ?
            `,
            [
              lessonId,
              title,
              parsedContent.explanation || null,
              formul || parsedContent.formul || null,
              example || parsedContent.example || null,
            ]
          );
      }

      // -----------------------------------------------
      // LISTENING
      // -----------------------------------------------

      if (section === "Listening") {
        await fluentiaDb
          .promise()
          .query(
            `
              INSERT INTO listening (
                lesson_id,
                audio_url,
                transcript
              )
              VALUES (?, ?, ?)
            `,
            [
              lessonId,
              audioUrl,
              transcript || content || null,
            ]
          );
      }

      // -----------------------------------------------
      // SPEAKING
      // -----------------------------------------------

      if (section === "Speaking") {
        await fluentiaDb
          .promise()
          .query(
            `
              INSERT INTO speaking (
                lesson_id,
                sentence,
                audio_url
              )
              VALUES (?, ?, ?)
            `,
            [
              lessonId,
              sentence || "",
              audioUrl,
            ]
          );
      }

      // -----------------------------------------------
      // READING
      // -----------------------------------------------

      if (section === "Reading") {
        await fluentiaDb
          .promise()
          .query(
            `
              INSERT INTO reading (
                lesson_id,
                content
              )
              VALUES (?, ?)
            `,
            [
              lessonId,
              content || "",
            ]
          );
      }

      return res.status(201).json({
        success: true,
        message: "Leçon créée avec succès.",
        lesson_id: lessonId,
      });
    } catch (error) {
      console.error(
        "❌ Création lesson :",
        error
      );

      return res.status(500).json({
        success: false,
        message:
          error.message ||
          "Erreur lors de la création de la leçon.",
      });
    }
  }
);

// =====================================================
// UPDATE LESSON
// PUT /api/fluentia/lessons/:id
// =====================================================

router.put(
  "/lessons/:id",
  upload.fields([
    {
      name: "image",
      maxCount: 1,
    },
    {
      name: "audio",
      maxCount: 1,
    },
  ]),
  async (req, res) => {
    const { id } = req.params;

    const {
      language_id,
      level_id,
      section,
      title,
      description,
      content,
      word,
      translation,
      formul,
      example,
      transcript,
      sentence,
    } = req.body;

    const allowedSections = [
      "Vocabulary",
      "Grammar",
      "Listening",
      "Speaking",
      "Reading",
    ];

    if (!language_id || !level_id) {
      return res.status(400).json({
        success: false,
        message:
          "La langue et le niveau sont obligatoires.",
      });
    }

    if (!title) {
      return res.status(400).json({
        success: false,
        message:
          "Le titre est obligatoire.",
      });
    }

    if (!allowedSections.includes(section)) {
      return res.status(400).json({
        success: false,
        message:
          "Section de leçon invalide.",
      });
    }

    try {
      // =================================================
      // CONVERT FLUENTIA LANGUAGE / LEVEL TO DATABASE IDs
      // =================================================

      const languageMap = {
        english: {
          name: "English",
          code: "en",
          native_name: "American English",
          flag: "🇺🇸",
          description:
            "Improve your English through practical and interactive lessons.",
        },

        french: {
          name: "French",
          code: "fr",
          native_name: "Français",
          flag: "🇫🇷",
          description:
            "Learn French naturally with vocabulary and conversations.",
        },

        spanish: {
          name: "Spanish",
          code: "es",
          native_name: "Español",
          flag: "🇪🇸",
          description:
            "Speak Spanish with confidence through practical lessons.",
        },

        chinese: {
          name: "Chinese",
          code: "zh",
          native_name: "中文",
          flag: "🇨🇳",
          description:
            "Discover Mandarin and HSK vocabulary.",
        },
      };

      // -------------------------------------------------
      // LANGUAGE
      // -------------------------------------------------

      let dbLanguageId;

      // Si le frontend envoie "english", "french", etc.
      const selectedLanguage =
        languageMap[String(language_id).toLowerCase()];

      if (selectedLanguage) {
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
              [selectedLanguage.code]
            );

        if (!languageRows.length) {
          return res.status(400).json({
            success: false,
            message:
              "Langue introuvable dans la base de données.",
          });
        }

        dbLanguageId = languageRows[0].id;
      } else {
        // Compatibilité avec un éventuel ID numérique
        const numericLanguageId =
          Number(language_id);

        if (!Number.isInteger(numericLanguageId)) {
          return res.status(400).json({
            success: false,
            message:
              "Langue Fluentia invalide.",
          });
        }

        const [languageRows] =
          await fluentiaDb
            .promise()
            .query(
              `
                SELECT id
                FROM languages
                WHERE id = ?
                LIMIT 1
              `,
              [numericLanguageId]
            );

        if (!languageRows.length) {
          return res.status(400).json({
            success: false,
            message:
              "Langue introuvable dans la base de données.",
          });
        }

        dbLanguageId = languageRows[0].id;
      }

      // -------------------------------------------------
      // LEVEL
      // -------------------------------------------------

      let dbLevelId;

      // Le frontend utilise A1, A2, B1... ou HSK1...
      const levelCode =
        String(level_id).trim().toUpperCase();

      const numericLevelId =
        Number(level_id);

      // Si level_id est un véritable ID numérique,
      // on vérifie directement cet ID.
      if (
        Number.isInteger(numericLevelId) &&
        String(numericLevelId) === String(level_id).trim()
      ) {
        const [levelRows] =
          await fluentiaDb
            .promise()
            .query(
              `
                SELECT id
                FROM levels
                WHERE id = ?
                  AND language_id = ?
                  AND is_active = 1
                LIMIT 1
              `,
              [
                numericLevelId,
                dbLanguageId,
              ]
            );

        if (!levelRows.length) {
          return res.status(400).json({
            success: false,
            message:
              "Le niveau sélectionné ne correspond pas à la langue.",
          });
        }

        dbLevelId = levelRows[0].id;
      } else {
        // Sinon on utilise le code Fluentia :
        // A1, A2, B1, B2, C1, C2, HSK1...
        const [levelRows] =
          await fluentiaDb
            .promise()
            .query(
              `
                SELECT id
                FROM levels
                WHERE language_id = ?
                  AND UPPER(code) = ?
                  AND is_active = 1
                LIMIT 1
              `,
              [
                dbLanguageId,
                levelCode,
              ]
            );

        if (!levelRows.length) {
          return res.status(400).json({
            success: false,
            message:
              "Le niveau sélectionné ne correspond pas à la langue.",
          });
        }

        dbLevelId = levelRows[0].id;
      }

      // =================================================
      // EXISTING LESSON
      // =================================================

      const [existingRows] =
        await fluentiaDb
          .promise()
          .query(
            `
              SELECT
                id,
                image_url,
                audio_url
              FROM lessons
              WHERE id = ?
              LIMIT 1
            `,
            [id]
          );

      if (!existingRows.length) {
        return res.status(404).json({
          success: false,
          message:
            "Leçon introuvable.",
        });
      }

      const existingLesson =
        existingRows[0];

      // =================================================
      // FILES
      // =================================================

      const imageFile =
        req.files?.image?.[0] || null;

      const audioFile =
        req.files?.audio?.[0] || null;

      const imageUrl = imageFile
        ? `/uploads/fluentia/images/${imageFile.filename}`
        : existingLesson.image_url;

      const audioUrl = audioFile
        ? `/uploads/fluentia/audio/${audioFile.filename}`
        : existingLesson.audio_url;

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
        // UPDATE MAIN LESSON
        // =================================================

        await connection.query(
          `
            UPDATE lessons
            SET
              language_id = ?,
              level_id = ?,
              section = ?,
              title = ?,
              description = ?,
              content = ?,
              image_url = ?,
              audio_url = ?
            WHERE id = ?
          `,
          [
            dbLanguageId,
            dbLevelId,
            section,
            title,
            description || null,
            content || null,
            imageUrl,
            audioUrl,
            id,
          ]
        );

        // =================================================
        // VOCABULARY
        // =================================================

        if (section === "Vocabulary") {
          if (!word || !translation) {
            throw new Error(
              "Vocabulary : word et translation sont obligatoires."
            );
          }

          let parsedContent = {};

          try {
            parsedContent =
              typeof content === "string"
                ? JSON.parse(content)
                : {};
          } catch {
            parsedContent = {};
          }

          const [rows] =
            await connection.query(
              `
                SELECT id
                FROM vocabulary
                WHERE lesson_id = ?
                LIMIT 1
              `,
              [id]
            );

          if (rows.length) {
            await connection.query(
              `
                UPDATE vocabulary
                SET
                  word = ?,
                  translation = ?,
                  pronunciation = ?,
                  phonetic = ?,
                  example_sentence = ?,
                  image_url = ?,
                  audio_url = ?
                WHERE lesson_id = ?
              `,
              [
                word,
                translation,
                parsedContent.pronunciation || null,
                parsedContent.phonetic || null,
                parsedContent.example_sentence || null,
                imageUrl,
                audioUrl,
                id,
              ]
            );
          } else {
            await connection.query(
              `
                INSERT INTO vocabulary (
                  lesson_id,
                  word,
                  translation,
                  pronunciation,
                  phonetic,
                  example_sentence,
                  image_url,
                  audio_url
                )
                VALUES (?, ?, ?, ?, ?, ?, ?, ?)
              `,
              [
                id,
                word,
                translation,
                parsedContent.pronunciation || null,
                parsedContent.phonetic || null,
                parsedContent.example_sentence || null,
                imageUrl,
                audioUrl,
              ]
            );
          }
        }

        // =================================================
        // GRAMMAR
        // =================================================

        if (section === "Grammar") {
          let parsedContent = {};

          try {
            parsedContent =
              typeof content === "string"
                ? JSON.parse(content)
                : {};
          } catch {
            parsedContent = {};
          }

          const [rows] =
            await connection.query(
              `
                SELECT id
                FROM grammar
                WHERE lesson_id = ?
                LIMIT 1
              `,
              [id]
            );

          if (rows.length) {
            await connection.query(
              `
                UPDATE grammar
                SET
                  rule_title = ?,
                  formul = ?,
                  example = ?
                WHERE lesson_id = ?
              `,
              [
                title,
                formul ||
                  parsedContent.formul ||
                  null,
                example ||
                  parsedContent.example ||
                  null,
                id,
              ]
            );
          } else {
            await connection.query(
              `
                INSERT INTO grammar (
                  lesson_id,
                  rule_title,
                  formul,
                  example
                )
                VALUES (?, ?, ?, ?)
              `,
              [
                id,
                title,
                formul ||
                  parsedContent.formul ||
                  null,
                example ||
                  parsedContent.example ||
                  null,
              ]
            );
          }
        }

        // =================================================
        // LISTENING
        // =================================================

        if (section === "Listening") {
          const [rows] =
            await connection.query(
              `
                SELECT id
                FROM listening
                WHERE lesson_id = ?
                LIMIT 1
              `,
              [id]
            );

          if (rows.length) {
            await connection.query(
              `
                UPDATE listening
                SET
                  audio_url = ?,
                  transcript = ?
                WHERE lesson_id = ?
              `,
              [
                audioUrl,
                transcript ||
                  content ||
                  null,
                id,
              ]
            );
          } else {
            await connection.query(
              `
                INSERT INTO listening (
                  lesson_id,
                  audio_url,
                  transcript
                )
                VALUES (?, ?, ?)
              `,
              [
                id,
                audioUrl,
                transcript ||
                  content ||
                  null,
              ]
            );
          }
        }

        // =================================================
        // SPEAKING
        // =================================================

        if (section === "Speaking") {
          const [rows] =
            await connection.query(
              `
                SELECT id
                FROM speaking
                WHERE lesson_id = ?
                LIMIT 1
              `,
              [id]
            );

          if (rows.length) {
            await connection.query(
              `
                UPDATE speaking
                SET
                  sentence = ?,
                  audio_url = ?
                WHERE lesson_id = ?
              `,
              [
                sentence || "",
                audioUrl,
                id,
              ]
            );
          } else {
            await connection.query(
              `
                INSERT INTO speaking (
                  lesson_id,
                  sentence,
                  audio_url
                )
                VALUES (?, ?, ?)
              `,
              [
                id,
                sentence || "",
                audioUrl,
              ]
            );
          }
        }

        // =================================================
        // READING
        // =================================================

        if (section === "Reading") {
          const [rows] =
            await connection.query(
              `
                SELECT id
                FROM reading
                WHERE lesson_id = ?
                LIMIT 1
              `,
              [id]
            );

          if (rows.length) {
            await connection.query(
              `
                UPDATE reading
                SET content = ?
                WHERE lesson_id = ?
              `,
              [
                content || "",
                id,
              ]
            );
          } else {
            await connection.query(
              `
                INSERT INTO reading (
                  lesson_id,
                  content
                )
                VALUES (?, ?)
              `,
              [
                id,
                content || "",
              ]
            );
          }
        }

        await connection.commit();

        return res.json({
          success: true,
          message:
            "Leçon modifiée avec succès.",
          lesson_id: id,
        });
      } catch (transactionError) {
        await connection.rollback();
        throw transactionError;
      } finally {
        connection.release();
      }
    } catch (error) {
      console.error(
        "❌ UPDATE lesson :",
        error
      );

      return res.status(500).json({
        success: false,
        message:
          error.message ||
          "Erreur lors de la modification de la leçon.",
      });
    }
  }
);

// =====================================================
// DELETE LESSON
// =====================================================

router.delete("/lessons/:id", (req, res) => {
  const { id } = req.params;

  fluentiaDb.query(
    `
      DELETE FROM lessons
      WHERE id = ?
    `,
    [id],
    (err, result) => {
      if (err) {
        console.error("❌ DELETE lesson :", err);

        return res.status(500).json({
          success: false,
          message: "Erreur suppression de la leçon.",
        });
      }

      if (result.affectedRows === 0) {
        return res.status(404).json({
          success: false,
          message: "Leçon introuvable.",
        });
      }

      res.json({
        success: true,
        message: "Leçon supprimée.",
      });
    }
  );
});

module.exports = router;
// STOOP  HALT