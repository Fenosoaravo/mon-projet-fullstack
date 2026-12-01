
// server/scripts/createFluentiaAdmin.js

const path = require("path");

require("dotenv").config({
  path: path.resolve(__dirname, "../.env")
});

const readline = require("readline/promises");
const bcrypt = require("bcryptjs");
const speakeasy = require("speakeasy");
const QRCode = require("qrcode");
const crypto = require("crypto");

const dbModule = require("../config/fluentiaDb");

const fluentiaDb =
  dbModule.fluentiaDb || dbModule.default || dbModule;

const db = typeof fluentiaDb.promise === "function"
  ? fluentiaDb.promise()
  : fluentiaDb;

// ==========================================
// ENCRYPTION
// ==========================================

function encryptSecret(secret) {
  const key = Buffer.from(
    process.env.ADMIN_TOTP_ENCRYPTION_KEY || "",
    "base64"
  );

  if (key.length !== 32) {
    throw new Error(
      "ADMIN_TOTP_ENCRYPTION_KEY doit contenir 32 octets en Base64."
    );
  }

  const iv = crypto.randomBytes(12);

  const cipher = crypto.createCipheriv(
    "aes-256-gcm",
    key,
    iv
  );

  const encrypted = Buffer.concat([
    cipher.update(secret, "utf8"),
    cipher.final()
  ]);

  const authTag = cipher.getAuthTag();

  return [
    iv.toString("hex"),
    authTag.toString("hex"),
    encrypted.toString("hex")
  ].join(":");
}

// ==========================================
// DATABASE TABLE
// ==========================================

async function createAdminTable() {
  await db.execute(`
    CREATE TABLE IF NOT EXISTS fluentia_admins (
      id INT UNSIGNED NOT NULL AUTO_INCREMENT,
      email VARCHAR(255) NOT NULL,
      password_hash VARCHAR(255) NOT NULL,
      totp_secret_enc TEXT NOT NULL,
      is_active TINYINT(1) NOT NULL DEFAULT 1,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      PRIMARY KEY (id),
      UNIQUE KEY unique_admin_email (email)
    ) ENGINE=InnoDB
      DEFAULT CHARSET=utf8mb4
      COLLATE=utf8mb4_unicode_ci
  `);
}

// ==========================================
// CREATE ADMINISTRATOR
// ==========================================

async function createAdmin() {
  const rl = readline.createInterface({
    input: process.stdin,
    output: process.stdout
  });

  try {
    console.log("\n======================================");
    console.log("       FLUENTIA ADMIN INITIALIZER");
    console.log("======================================\n");

    const email = (
      await rl.question("Email administrateur : ")
    ).trim().toLowerCase();

    const password = await rl.question(
      "Mot de passe administrateur : "
    );

    const confirmation = await rl.question(
      "Confirmer le mot de passe : "
    );

    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      throw new Error("Adresse email invalide.");
    }

    if (password.length < 12) {
      throw new Error(
        "Le mot de passe doit contenir au moins 12 caractères."
      );
    }

    if (password !== confirmation) {
      throw new Error("Les mots de passe ne correspondent pas.");
    }

    if (!process.env.JWT_SECRET) {
      throw new Error("JWT_SECRET manquante dans server/.env.");
    }

    if (
      Buffer.from(
        process.env.ADMIN_TOTP_ENCRYPTION_KEY || "",
        "base64"
      ).length !== 32
    ) {
      throw new Error(
        "ADMIN_TOTP_ENCRYPTION_KEY absente ou invalide."
      );
    }

    await createAdminTable();

    // Un seul compte administrateur autorisé.
    const [existingAdmins] = await db.execute(
      "SELECT id FROM fluentia_admins LIMIT 1"
    );

    if (existingAdmins.length > 0) {
      throw new Error(
        "Un administrateur existe déjà. Initialisation refusée."
      );
    }

    // Générer le secret FreeOTP.
    const secret = speakeasy.generateSecret({
      name: `Fluentia Admin (${email})`,
      issuer: "Fluentia",
      length: 20
    });

    // Chiffrer le secret.
    const encryptedSecret = encryptSecret(secret.base32);

    // Hasher le mot de passe.
    const passwordHash = await bcrypt.hash(password, 12);

    // Enregistrer le compte.
    await db.execute(
      `INSERT INTO fluentia_admins
       (email, password_hash, totp_secret_enc, is_active)
       VALUES (?, ?, ?, 1)`,
      [email, passwordHash, encryptedSecret]
    );

    // Générer le QR code.
    const qrPath = path.join(
      __dirname,
      "fluentia-admin-freeotp.png"
    );

    await QRCode.toFile(qrPath, secret.otpauth_url, {
      width: 350,
      margin: 2,
      errorCorrectionLevel: "H"
    });

    console.log("\n======================================");
    console.log(" ADMINISTRATEUR CRÉÉ AVEC SUCCÈS");
    console.log("======================================");
    console.log(`Email : ${email}`);
    console.log(`QR code : ${qrPath}`);
    console.log("\nScanne ce QR code avec FreeOTP.");
    console.log(
      "Vérifie que FreeOTP génère bien un code à 6 chiffres."
    );
    console.log(
      "\nIMPORTANT : protège le QR code et supprime-le après son import."
    );
    console.log(
      "Le secret OTP ne doit jamais être publié ni partagé."
    );

  } finally {
    rl.close();
  }
}

// ==========================================
// EXECUTION
// ==========================================

createAdmin()
  .catch((error) => {
    console.error("\nINITIALISATION IMPOSSIBLE:");
    console.error(error.message);
    process.exitCode = 1;
  })
  .finally(async () => {
    try {
      await db.end();
    } catch (error) {
      console.error("Database closing error:", error.message);
    }
  });
