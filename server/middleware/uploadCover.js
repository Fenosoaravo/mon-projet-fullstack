const multer = require("multer");
const path = require("path");
const fs = require("fs");

const coverDir = path.join(
  __dirname,
  "../uploads/couverture"
);

// créer dossier auto
if (!fs.existsSync(coverDir)) {
  fs.mkdirSync(coverDir, { recursive: true });
}

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, coverDir);
  },

  filename: (req, file, cb) => {
    const unique =
      Date.now() +
      "-" +
      Math.round(Math.random() * 1e9);

    cb(
      null,
      unique + path.extname(file.originalname)
    );
  },
});

const uploadCover = multer({
  storage,

  limits: {
    fileSize: 10 * 1024 * 1024,
  },

  fileFilter: (req, file, cb) => {
    const allowed = /jpg|jpeg|jfif|png|webp/;

    const ext = allowed.test(
      path.extname(file.originalname).toLowerCase()
    );

    const mime = allowed.test(file.mimetype);

    if (ext && mime) {
      cb(null, true);
    } else {
      cb(
        new Error(
          "Seulement jpg png jpeg webp"
        )
      );
    }
  },
});

module.exports = uploadCover;