// MON-PROJET-FULLSTACK/server/routes/box.js:
const express = require('express');
const router = express.Router();
const db = require('../config/db');
const multer = require('multer');
const path = require('path');
const fs = require("fs");

// Configuration du stockage
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, 'uploads/');
  },
  filename: (req, file, cb) => {
    cb(null, Date.now() + path.extname(file.originalname));
  }
});

const upload = multer({
  storage,
  limits: { fileSize: 50 * 1024 * 1024 }, // 10 Mo // ⬆️ Augmenté à 50 Mo si tu veux autoriser des vidéos
  fileFilter: (req, file, cb) => {
    const allowedTypes = /jpeg|jpg|png|webp|jfif|gif|mp4|webm|ogg|pdf|mp3|wav|m4a|mpeg/;
    const mimetype = allowedTypes.test(file.mimetype.toLowerCase());
    const extname = allowedTypes.test(path.extname(file.originalname).toLowerCase());

    if (mimetype && extname) {
      return cb(null, true);
    }
    cb(new Error('Seuls les fichiers image, vidéo et PDF sont autorisés.'));
  }
});

// router.post('/send', upload.array('files', 10), (req, res) => {
//   const { senderId, receiverId, mp } = req.body;
//   const filesArray = req.files?.map(file => file.filename) || [];
//   const files = filesArray.length ? JSON.stringify(filesArray) : null;

//   const sql = 'INSERT INTO box (sender_id, receiver_id, mp, files) VALUES (?, ?, ?, ?)';
//   db.query(sql, [senderId, receiverId, mp, files], (err, result) => {
//     if (err) {
//       console.error('Erreur DB:', err);
//       return res.status(500).json({ message: 'Erreur lors de l\'enregistrement.' });
//     }

//     const newMessage = {
//       id: result.insertId,
//       sender_id: parseInt(senderId),
//       receiver_id: parseInt(receiverId),
//       mp,
//       files: filesArray,
//       sent_at: new Date()
//     };

//     // Envoi du message via Socket.io
//     const io = req.app.get('io');
//     if (io) {
//       io.to(receiverId.toString()).emit('receiveMessage', newMessage);
//     }

//     res.status(200).json(newMessage);
//   });
// });
router.post('/send', upload.array('files', 10), (req, res) => {

  const { senderId, receiverId, mp, reply_to} = req.body;
  // const filesArray = req.files?.map(file => file.filename) || [];
  // const files = filesArray.length ? JSON.stringify(filesArray) : null;
  const filesArray = req.files?.map(file => ({ filename: file.filename, mimetype: file.mimetype })) || [];
  const files = filesArray.length ? JSON.stringify(filesArray) : null;
  const sql = `INSERT INTO box (sender_id, receiver_id, mp, files, reply_to) VALUES (?, ?, ?, ?, ?)`;
  db.query(sql, [senderId, receiverId, mp, files, reply_to || null], (err, result) => {

      if (err) {
        console.error(err);
        return res.status(500).json({
          message: "Erreur DB"
        });
      }

      const getMessage = `
        SELECT
          b.*,

          r.mp AS reply_message,
          r.files AS reply_files,
          r.sender_id AS reply_sender_id,

          u.name AS reply_sender_name

        FROM box b

        LEFT JOIN box r
          ON b.reply_to = r.id

        LEFT JOIN users u
          ON r.sender_id = u.id

        WHERE b.id = ?
      `;

      db.query(
        getMessage,
        [result.insertId],
        (err2, rows) => {

          if (err2) {
            return res.status(500).json(err2);
          }

          const newMessage = rows[0];

          const io = req.app.get("io");

          if (io) {

            io.to(receiverId.toString())
              .emit("receiveMessage", newMessage);

            io.to(senderId.toString())
              .emit("receiveMessage", newMessage);
          }

          res.json(newMessage);
        }
      );
    }
  );
});

router.post("/camera", upload.single("photo"), async (req, res) => {

  try {

      const {
          senderId,
          receiverId
      } = req.body;

      if (!req.file) {
          return res.status(400).json({
              message: "Aucune photo."
          });
      }

      // const files = JSON.stringify([
      //     req.file.filename
      // ]);
      const files = JSON.stringify([
        {
            filename: req.file.filename,
            mimetype: req.file.mimetype
        }
      ]);

      const [result] = await db.query(
          `
          INSERT INTO box
          (
              sender_id,
              receiver_id,
              mp,
              files,
              sent_at
          )
          VALUES
          (?, ?, '', ?, NOW())
      `,
          [
              senderId,
              receiverId,
              files
          ]
      );

      const [rows] = await db.query(
          "SELECT * FROM box WHERE id=?",
          [result.insertId]
      );

      const message = rows[0];

      req.io.emit("receiveMessage", message);

      res.json(message);

  } catch (err) {

      console.error(err);

      res.status(500).json(err);

  }

}
);

// Pour discussion complète entre deux utilisateurs
// router.get('/conversation/:userId/:friendId', (req, res) => {
//   const { userId, friendId } = req.params;
//   const sql = `
//     SELECT * FROM box
//     WHERE (sender_id = ? AND receiver_id = ?)
//        OR (sender_id = ? AND receiver_id = ?)
//     ORDER BY sent_at ASC
//   `;
//   db.query(sql, [userId, friendId, friendId, userId], (err, results) => {
//     if (err) return res.status(500).json({ message: 'Erreur messages.' });
//     res.json(results);
//   });
// });
router.get('/conversation/:userId/:friendId', (req, res) => {

  const {
    userId,
    friendId
  } = req.params;

  const sql = `
    SELECT

      b.*,

      r.mp AS reply_message,
      r.files AS reply_files,
      r.sender_id AS reply_sender_id,

      u.name AS reply_sender_name

    FROM box b

    LEFT JOIN box r
      ON b.reply_to = r.id

    LEFT JOIN users u
      ON r.sender_id = u.id

    WHERE
      (
        b.sender_id = ?
        AND b.receiver_id = ?
      )
      OR
      (
        b.sender_id = ?
        AND b.receiver_id = ?
      )

    ORDER BY b.sent_at ASC
  `;

  db.query(
    sql,
    [
      userId,
      friendId,
      friendId,
      userId
    ],
    (err, results) => {

      if (err) {
        return res.status(500).json({
          message: "Erreur messages"
        });
      }

      res.json(results);
    }
  );
});

router.get('/last-messages/:userId', (req, res) => {
  const { userId } = req.params;

  const lastMessagesQuery = `
    SELECT
      b.*,
      u.id AS friend_id,
      u.name AS friend_username,
      u.email AS friend_email,
      u.gender AS friend_gender,
      p.avatar AS friend_avatar
    FROM (
      SELECT *
      FROM (
        SELECT
          *,
          LEAST(sender_id, receiver_id) AS user1,
          GREATEST(sender_id, receiver_id) AS user2,
          ROW_NUMBER() OVER (
            PARTITION BY LEAST(sender_id, receiver_id), GREATEST(sender_id, receiver_id)
            ORDER BY sent_at DESC
          ) as rn
        FROM box
        WHERE sender_id = ? OR receiver_id = ?
      ) ranked
      WHERE ranked.rn = 1
    ) b
    JOIN users u ON u.id = CASE
      WHEN b.sender_id = ? THEN b.receiver_id
      ELSE b.sender_id
    END
    LEFT JOIN profiles p ON p.user_id = u.id
    ORDER BY b.sent_at DESC
  `;

  db.query(lastMessagesQuery, [userId, userId, userId], (err, results) => {
    if (err) {
      console.error('Erreur SQL:', err);
      return res.status(500).json({
        error: err,
        message: err.message,
        code: err.code,
        sql: err.sqlMessage
      });
    }
    // console.log(results);
    res.json(results);
  });
});

// Marquer les messages comme lus
router.put('/mark-as-read/:senderId/:receiverId', (req, res) => {
  const { senderId, receiverId } = req.params;
  const sql = `
    UPDATE box
    SET is_read = TRUE
    WHERE sender_id = ? AND receiver_id = ? AND is_read = FALSE
  `;
  db.query(sql, [senderId, receiverId], (err, result) => {
    if (err) return res.status(500).json({ message: 'Erreur lors de la mise à jour.' });
    res.json({ message: 'Messages marqués comme lus.' });
  });
});

// Supprimer un message
// router.delete('/:messageId', (req, res) => {
//   const { messageId } = req.params;

//   // 1. Récupérer les fichiers associés (pour pouvoir les supprimer du dossier uploads si besoin)
//   const getQuery = 'SELECT files FROM box WHERE id = ?';
//   db.query(getQuery, [messageId], (err, result) => {
//     if (err) return res.status(500).json({ message: 'Erreur de récupération' });

//     if (result.length === 0) return res.status(404).json({ message: 'Message introuvable' });

//     const files = result[0].files;
//     if (files) {
//       const fileList = files.split(',');
//       const fs = require('fs');
//       fileList.forEach(file => {
//         const filePath = path.join(__dirname, '../uploads/', file);
//         if (fs.existsSync(filePath)) fs.unlinkSync(filePath);
//       });
//     }

//     // 2. Supprimer le message de la base de données
//     const deleteQuery = 'DELETE FROM box WHERE id = ?';
//     db.query(deleteQuery, [messageId], (err) => {
//       if (err) return res.status(500).json({ message: 'Erreur suppression DB' });
//       res.json({ message: 'Message supprimé' });
//     });
//   });
// });
router.delete("/:messageId", (req, res) => {

  const { messageId } = req.params;

  db.query(
      "SELECT * FROM box WHERE id=?",
      [messageId],
      (err, rows) => {

          if (err)
              return res.status(500).json(err);

          if (!rows.length)
              return res.status(404).json({
                  message: "Message introuvable"
              });

          const message = rows[0];

          let files = [];

          if (message.files) {

              // try {

              //     files = JSON.parse(message.files);

              // } catch {

              //     files = [message.files];

              // }
              try {

                const parsed = JSON.parse(message.files);

                files = Array.isArray(parsed)
                    ? parsed
                    : [parsed];

              } catch {

                  files = [message.files];

              }

          }

          files.forEach(file => {

            const filename =
                typeof file === "string"
                    ? file
                    : file.filename;

            if (!filename) return;

            const filepath = path.join(
                __dirname,
                "../uploads",
                filename
            );

            if (fs.existsSync(filepath)) {
                fs.unlinkSync(filepath);
            }

          });

          db.query(
              "DELETE FROM box WHERE id=?",
              [messageId],
              (err2) => {

                  if (err2)
                      return res.status(500).json(err2);

                  const io = req.app.get("io");

                  io.to(message.sender_id.toString())
                      .emit("messageDeleted", {
                          id: message.id
                      });

                  io.to(message.receiver_id.toString())
                      .emit("messageDeleted", {
                          id: message.id
                      });

                  res.json({
                      success: true
                  });

              }
          );

      }
  );

});

// Ajouter une réaction à un message
// router.post('/react', (req, res) => {
//   const { messageId, userId, emoji } = req.body;

//   if (!messageId || !userId || !emoji) {
//     return res.status(400).json({ error: 'Champs manquants' });
//   }

//   const sqlUpdate = 'UPDATE box SET reaction = ? WHERE id = ?';
//   db.query(sqlUpdate, [emoji, messageId], (err) => {
//     if (err) {
//       console.error('Erreur SQL update réaction:', err);
//       return res.status(500).json({ error: 'Erreur DB update' });
//     }

//     const sqlSelect = 'SELECT * FROM box WHERE id = ?';
//     db.query(sqlSelect, [messageId], (err, results) => {
//       if (err) {
//         console.error('Erreur SQL select réaction:', err);
//         return res.status(500).json({ error: 'Erreur DB select' });
//       }

//       if (results.length === 0) {
//         return res.status(404).json({ error: 'Message non trouvé' });
//       }

//       const updatedMessage = results[0];

//       // 🔹 Récupérer socket.io
//       const io = req.app.get('io');
//       if (io) {
//         io.to(updatedMessage.receiver_id.toString()).emit('messageReacted', updatedMessage);
//         io.to(updatedMessage.sender_id.toString()).emit('messageReacted', updatedMessage);
//       }

//       res.json(updatedMessage);
//     });
//   });
// });
router.post('/react', (req, res) => {
  const { messageId, userId, emoji } = req.body;

  if (!messageId || !userId || !emoji) {
    return res.status(400).json({ error: 'Champs manquants' });
  }

  const sql = 'UPDATE box SET reaction = ? WHERE id = ?';

  db.query(sql, [emoji, messageId], (err) => {
    if (err) {
      return res.status(500).json({ error: err.message });
    }

    const sql = `
      SELECT

        b.*,

        r.mp AS reply_message,
        r.files AS reply_files,
        r.sender_id AS reply_sender_id,

        u.name AS reply_sender_name

      FROM box b

      LEFT JOIN box r
        ON b.reply_to = r.id

      LEFT JOIN users u
        ON r.sender_id = u.id

      WHERE b.id = ?
    `;

    db.query(sql, [messageId], (err2, results) => {
      if (err2 || results.length === 0) {
        return res.status(500).json({ error: 'Message introuvable' });
      }

      const updatedMessage = results[0];

      const io = req.app.get('io');
      io?.to(updatedMessage.receiver_id.toString()).emit('messageReacted', updatedMessage);
      io?.to(updatedMessage.sender_id.toString()).emit('messageReacted', updatedMessage);

      res.json(updatedMessage);
    });
  });
});

router.get('/unread-count/:userId', (req, res) => {
  const { userId } = req.params;

  const sql = `
    SELECT COUNT(*) AS total
    FROM box
    WHERE receiver_id = ?
    AND is_read = 0
  `;

  db.query(sql, [userId], (err, result) => {

    if (err) {
      console.error(err);
      return res.status(500).json(err);
    }

    res.json({
      count: result[0].total
    });
  });
});

module.exports = router;
