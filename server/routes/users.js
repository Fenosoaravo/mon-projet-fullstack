// mon-projet-fullstack/server/routes/users.js:
const express = require("express");
const multer = require("multer");
const path = require("path");
const router = express.Router();
const db = require("../config/db");
const verifyToken = require("../middleware/authMiddleware");
const uploadCover = require("../middleware/uploadCover");
const fs = require("fs");

// ================= MULTER =================
const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, "uploads"),
  filename: (req, file, cb) => {
    cb(null, Date.now() + "-" + file.originalname);
  }
});

const upload = multer({ storage });

// ================= GET ME =================
router.get("/me", verifyToken, (req, res) => {

  if (!req.user || !req.user.id) {
    return res.status(401).json({ message: "Non autorisé" });
  }

  const sql = `
    SELECT
      users.id,
      users.name,
      users.last_seen,
      users.is_online,
      users.email,
      users.gender,
      profiles.avatar,
      cover_photos.cover_photo
    FROM users
    LEFT JOIN profiles ON users.id = profiles.user_id
    LEFT JOIN cover_photos ON users.id = cover_photos.user_id
    WHERE users.id = ?
    LIMIT 1
  `;

  db.query(sql, [req.user.id], (err, result) => {
    if (err) {
      console.error("SQL ERROR:", err);
      return res.status(500).json({ message: "Erreur base de données" });
    }

    if (!result.length) {
      return res.status(404).json({ message: "Utilisateur introuvable" });
    }

    res.json(result[0]);
  });
});

// ================= UPDATE PROFILE =================
// router.put("/update", verifyToken, (req, res) => {
//   const { name, gender } = req.body;

//   if (!req.user?.id) {
//     return res.status(401).json({ message: "Non autorisé" });
//   }

//   const sql = "UPDATE users SET name = ?, gender = ? WHERE id = ?";

//   db.query(sql, [name, gender, req.user.id], (err) => {
//     if (err) {
//       console.error("UPDATE ERROR:", err);
//       return res.status(500).json({ message: "Erreur serveur" });
//     }

//     res.json({ message: "Profil mis à jour" });
//   });
// });

// ================= UPLOAD AVATAR =================
// router.put(
//   "/avatar",
//   verifyToken,
//   upload.single("avatar"),
//   (req, res) => {
//     if (!req.user?.id) {
//       return res.status(401).json({ message: "Non autorisé" });
//     }

//     if (!req.file) {
//       return res.status(400).json({ message: "Aucun fichier envoyé" });
//     }

//     const avatarPath = req.file.filename;

//     // vérifier si profile existe
//     const checkSql = "SELECT * FROM profiles WHERE user_id = ?";

//     db.query(checkSql, [req.user.id], (err, result) => {
//       if (err) {
//         console.error(err);
//         return res.status(500).json({ message: "Erreur serveur" });
//       }

//       if (result.length > 0) {
//         // UPDATE
//         const updateSql = "UPDATE profiles SET avatar = ? WHERE user_id = ?";
//         db.query(updateSql, [avatarPath, req.user.id], (err2) => {
//           if (err2) {
//             console.error(err2);
//             return res.status(500).json({ message: "Erreur update avatar" });
//           }

//           return res.json({
//             message: "Avatar mis à jour",
//             avatar: avatarPath,
//           });
//         });
//       } else {
//         // INSERT
//         const insertSql = "INSERT INTO profiles (user_id, avatar) VALUES (?, ?)";
//         db.query(insertSql, [req.user.id, avatarPath], (err3) => {
//           if (err3) {
//             console.error(err3);
//             return res.status(500).json({ message: "Erreur insert avatar" });
//           }

//           return res.json({
//             message: "Avatar créé",
//             avatar: avatarPath,
//           });
//         });
//       }
//     });
//   }
// );
router.put(
  "/avatar",
  verifyToken,
  upload.single("avatar"),
  (req, res) => {
    if (!req.user?.id) {
      return res.status(401).json({ message: "Non autorisé" });
    }

    if (!req.file) {
      return res.status(400).json({ message: "Aucun fichier envoyé" });
    }

    const avatarPath = req.file.filename;

    const checkSql = "SELECT * FROM profiles WHERE user_id = ?";

    db.query(checkSql, [req.user.id], (err, result) => {
      if (err) return res.status(500).json({ message: "Erreur serveur" });

      const finish = () => {
        // ✅ 1. CRÉER POST AUTO
        const postSql = `
          INSERT INTO posts (user_id, type, created_at)
          VALUES (?, ?, NOW())
        `;

        db.query(
          postSql,
          [
            req.user.id,
            "update_profile"
          ],
          (err2) => {
            if (err2) console.error("POST ERROR:", err2);
          }
        );

        return res.json({
          message: "Avatar mis à jour",
          avatar: avatarPath,
        });
      };

      if (result.length > 0) {
        const updateSql = "UPDATE profiles SET avatar = ? WHERE user_id = ?";
        db.query(updateSql, [avatarPath, req.user.id], (err2) => {
          if (err2) return res.status(500).json({ message: "Erreur update avatar" });
          finish();
        });
      } else {
        const insertSql = "INSERT INTO profiles (user_id, avatar) VALUES (?, ?)";
        db.query(insertSql, [req.user.id, avatarPath], (err3) => {
          if (err3) return res.status(500).json({ message: "Erreur insert avatar" });
          finish();
        });
      }
    });
  }
);

// UPDATE COVER PHOTO
// router.put(
//   "/cover",
//   verifyToken,
//   uploadCover.single("cover"),
//   (req, res) => {

//     if (!req.user?.id) {
//       return res.status(401).json({
//         message: "Non autorisé",
//       });
//     }

//     if (!req.file) {
//       return res.status(400).json({
//         message: "Aucun fichier",
//       });
//     }

//     const userId = req.user.id;

//     // 🔥 récupérer ancienne cover
//     const getSql =
//       "SELECT * FROM cover_photos WHERE user_id = ?";

//     db.query(getSql, [userId], (err, result) => {

//       if (err) {
//         console.error(err);
//         return res.status(500).json(err);
//       }

//       const oldCover =
//         result[0]?.cover_photo;

//       // 🔥 supprimer ancienne image
//       if (oldCover) {

//         const oldPath = path.join(
//           __dirname,
//           "../uploads/couverture",
//           oldCover
//         );

//         if (fs.existsSync(oldPath)) {
//           fs.unlinkSync(oldPath);
//         }
//       }

//       // 🔥 vérifier si existe déjà
//       if (result.length > 0) {

//         const updateSql = `
//           UPDATE cover_photos
//           SET cover_photo = ?
//           WHERE user_id = ?
//         `;

//         db.query(
//           updateSql,
//           [req.file.filename, userId],
//           (err2) => {

//             if (err2) {
//               console.error(err2);
//               return res.status(500).json(err2);
//             }

//             return res.json({
//               success: true,
//               cover_photo: req.file.filename,
//             });
//           }
//         );

//       } else {

//         const insertSql = `
//           INSERT INTO cover_photos
//           (user_id, cover_photo)
//           VALUES (?, ?)
//         `;

//         db.query(
//           insertSql,
//           [userId, req.file.filename],
//           (err3) => {

//             if (err3) {
//               console.error(err3);
//               return res.status(500).json(err3);
//             }

//             return res.json({
//               success: true,
//               cover_photo: req.file.filename,
//             });
//           }
//         );
//       }
//     });
//   }
// );
router.put(
  "/cover",
  verifyToken,
  uploadCover.single("cover"),
  async (req, res) => {

    if (!req.user?.id) {
      return res.status(401).json({
        message: "Non autorisé",
      });
    }

    if (!req.file) {
      return res.status(400).json({
        message: "Aucun fichier",
      });
    }

    const userId = req.user.id;

    // 🔥 récupérer ancienne cover
    const getSql =
      "SELECT * FROM cover_photos WHERE user_id = ?";

    db.query(getSql, [userId], (err, result) => {

      if (err) {
        console.error(err);
        return res.status(500).json(err);
      }

      const oldCover =
        result[0]?.cover_photo;

      // 🔥 supprimer ancienne image
      if (oldCover) {

        const oldPath = path.join(
          __dirname,
          "../uploads/couverture",
          oldCover
        );

        if (fs.existsSync(oldPath)) {
          fs.unlinkSync(oldPath);
        }
      }

      // =========================
      // 🔥 FINISH FUNCTION
      // =========================
      const finish = () => {

        // ✅ CRÉER POST AUTO
        const postSql = `
          INSERT INTO posts (
            user_id,
            type,
            legend,
            created_at
          )
          VALUES (?, ?, ?, NOW())
        `;

        db.query(
          postSql,
          [
            userId,
            "update_cover",
            "a mis à jour sa photo de couverture"
          ],
          (postErr) => {

            if (postErr) {
              console.error("POST ERROR:", postErr);
            }

          }
        );

        return res.json({
          success: true,
          cover_photo: req.file.filename,
        });
      };

      // =========================
      // UPDATE EXISTING COVER
      // =========================
      if (result.length > 0) {

        const updateSql = `
          UPDATE cover_photos
          SET cover_photo = ?
          WHERE user_id = ?
        `;

        db.query(
          updateSql,
          [req.file.filename, userId],
          (err2) => {

            if (err2) {
              console.error(err2);
              return res.status(500).json(err2);
            }

            finish();
          }
        );

      } else {

        // =========================
        // INSERT NEW COVER
        // =========================
        const insertSql = `
          INSERT INTO cover_photos
          (user_id, cover_photo)
          VALUES (?, ?)
        `;

        db.query(
          insertSql,
          [userId, req.file.filename],
          (err3) => {

            if (err3) {
              console.error(err3);
              return res.status(500).json(err3);
            }

            finish();
          }
        );
      }
    });
  }
);

// router.get("/:id/status", async (req, res) => {

//   const id = req.params.id;

//   const [rows] = await db.query(
//       `
//       SELECT last_seen
//       FROM users
//       WHERE id = ?
//       `,
//       [id]
//   );

//   res.json(rows[0]);

// });
router.get("/:id/status", (req, res) => {

  const id = req.params.id;

  db.query(

      `
      SELECT
          last_seen,
          is_online
      FROM users
      WHERE id = ?
      `,

      [id],

      (err, rows) => {

          if (err) {

              console.error(err);

              return res.status(500).json(err);

          }

          res.json(rows[0]);

      }

  );

});

module.exports = router;
// STOOP