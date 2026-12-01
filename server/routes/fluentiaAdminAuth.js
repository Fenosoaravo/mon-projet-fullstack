
// server/routes/fluentiaAdminAuth.js
const express = require("express");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const speakeasy = require("speakeasy");
const crypto = require("crypto");

const router = express.Router();

const dbModule = require("../config/fluentiaDb");
const fluentiaDb =
  dbModule.fluentiaDb || dbModule.default || dbModule;

const db = typeof fluentiaDb.promise === "function"
  ? fluentiaDb.promise()
  : fluentiaDb;

// ==========================================
// CONFIGURATION
// ==========================================

const JWT_SECRET = process.env.JWT_SECRET;
const ENCRYPTION_KEY = process.env.ADMIN_TOTP_ENCRYPTION_KEY;

const decryptSecret = (encryptedValue) => {
  if (!ENCRYPTION_KEY) {
    throw new Error("ADMIN_TOTP_ENCRYPTION_KEY manquante.");
  }

  const key = Buffer.from(ENCRYPTION_KEY, "base64");

  if (key.length !== 32) {
    throw new Error("La clé de chiffrement doit contenir 32 octets.");
  }

  const [ivHex, authTagHex, encryptedHex] =
    encryptedValue.split(":");

  if (!ivHex || !authTagHex || !encryptedHex) {
    throw new Error("Format du secret OTP invalide.");
  }

  const iv = Buffer.from(ivHex, "hex");
  const authTag = Buffer.from(authTagHex, "hex");
  const encrypted = Buffer.from(encryptedHex, "hex");

  const decipher = crypto.createDecipheriv(
    "aes-256-gcm",
    key,
    iv
  );

  decipher.setAuthTag(authTag);

  return Buffer.concat([
    decipher.update(encrypted),
    decipher.final()
  ]).toString("utf8");
};

// ==========================================
// ROUTE 1 : LOGIN PASSWORD
// POST /login
// ==========================================

router.post("/login", async (req, res) => {
  try {
    if (!JWT_SECRET) {
      throw new Error("JWT_SECRET manquante.");
    }

    const email = String(req.body.email || "")
      .trim()
      .toLowerCase();

    const password = req.body.password;

    if (!email || typeof password !== "string" || !password) {
      return res.status(400).json({
        success: false,
        message: "Veuillez remplir tous les champs."
      });
    }

    const [admins] = await db.execute(
      `SELECT id, email, password_hash, is_active
       FROM fluentia_admins
       WHERE email = ?
       LIMIT 1`,
      [email]
    );

    if (!admins.length) {
      return res.status(401).json({
        success: false,
        message: "Identifiants incorrects."
      });
    }

    const admin = admins[0];

    if (!admin.is_active) {
      return res.status(403).json({
        success: false,
        message: "Compte administrateur désactivé."
      });
    }

    const passwordValid = await bcrypt.compare(
      password,
      admin.password_hash
    );

    if (!passwordValid) {
      return res.status(401).json({
        success: false,
        message: "Identifiants incorrects."
      });
    }

    // Jeton temporaire : uniquement pour la vérification OTP.
    const challengeToken = jwt.sign(
      {
        id: admin.id,
        role: "admin",
        purpose: "admin_otp"
      },
      JWT_SECRET,
      {
        expiresIn: "5m",
        issuer: "Fluentia"
      }
    );

    return res.status(200).json({
      success: true,
      requiresOTP: true,
      challengeToken,
      message: "Mot de passe validé. Vérifiez votre code FreeOTP."
    });

  } catch (error) {
    console.error("FLUENTIA ADMIN LOGIN ERROR:", error);

    return res.status(500).json({
      success: false,
      message: "Erreur interne lors de la connexion."
    });
  }
});

// ==========================================
// ROUTE 2 : VERIFY OTP
// POST /verify-otp
// ==========================================

router.post("/verify-otp", async (req, res) => {
  try {
    if (!JWT_SECRET || !ENCRYPTION_KEY) {
      throw new Error("Configuration de sécurité incomplète.");
    }

    const { challengeToken, otp } = req.body;

    if (
      typeof challengeToken !== "string" ||
      !/^\d{6}$/.test(String(otp || ""))
    ) {
      return res.status(400).json({
        success: false,
        message: "Code OTP ou session invalide."
      });
    }

    // Vérifier le jeton temporaire.
    let challenge;

    try {
      challenge = jwt.verify(
        challengeToken,
        JWT_SECRET,
        {
          issuer: "Fluentia"
        }
      );
    } catch {
      return res.status(401).json({
        success: false,
        message: "Session expirée. Veuillez vous reconnecter."
      });
    }

    if (
      challenge.role !== "admin" ||
      challenge.purpose !== "admin_otp" ||
      !challenge.id
    ) {
      return res.status(401).json({
        success: false,
        message: "Session administrateur invalide."
      });
    }

    // Récupérer l'administrateur.
    const [admins] = await db.execute(
      `SELECT id, email, totp_secret_enc, is_active
       FROM fluentia_admins
       WHERE id = ?
       LIMIT 1`,
      [challenge.id]
    );

    if (!admins.length || !admins[0].is_active) {
      return res.status(401).json({
        success: false,
        message: "Compte administrateur introuvable."
      });
    }

    const admin = admins[0];

    // Déchiffrer le secret FreeOTP.
    const secret = decryptSecret(admin.totp_secret_enc);

    // Vérifier le code TOTP.
    const otpValid = speakeasy.totp.verify({
      secret,
      encoding: "base32",
      token: String(otp),
      window: 1
    });

    if (!otpValid) {
      return res.status(401).json({
        success: false,
        message: "Code de vérification incorrect."
      });
    }

    // Générer le véritable JWT administrateur.
    const token = jwt.sign(
      {
        id: admin.id,
        email: admin.email,
        role: "admin"
      },
      JWT_SECRET,
      {
        expiresIn: "8h",
        issuer: "Fluentia"
      }
    );

    return res.status(200).json({
      success: true,
      token,
      message: "Authentification administrateur réussie."
    });

  } catch (error) {
    console.error("FLUENTIA ADMIN OTP ERROR:", error);

    return res.status(500).json({
      success: false,
      message: "Erreur interne lors de la vérification OTP."
    });
  }
});

// ==========================================
// ROUTE 3 : GENERATE SECURE ADMIN ROUTE TOKEN
// POST /create-route-token
// ==========================================

router.post("/create-route-token", async (req, res) => {
  try {
    if (!JWT_SECRET) {
      throw new Error("JWT_SECRET manquante.");
    }

    // Récupérer le JWT administrateur
    const authHeader = req.headers.authorization || "";

    if (!authHeader.startsWith("Bearer ")) {
      return res.status(401).json({
        success: false,
        message: "Authentification administrateur requise."
      });
    }

    const adminToken = authHeader.slice(7);

    // Vérifier le JWT Admin
    let adminPayload;

    try {
      adminPayload = jwt.verify(adminToken, JWT_SECRET, {
        issuer: "Fluentia"
      });
    } catch {
      return res.status(401).json({
        success: false,
        message: "Session administrateur invalide ou expirée."
      });
    }

    if (
      adminPayload.role !== "admin" ||
      !adminPayload.id
    ) {
      return res.status(403).json({
        success: false,
        message: "Accès administrateur refusé."
      });
    }

    // Générer un token alphanumérique de navigation
    const routeToken = crypto.randomBytes(32).toString("hex");

    return res.status(200).json({
      success: true,
      routeToken,
      message: "Lien sécurisé Admin généré."
    });

  } catch (error) {
    console.error("FLUENTIA ADMIN ROUTE TOKEN ERROR:", error);

    return res.status(500).json({
      success: false,
      message: "Impossible de générer le lien sécurisé Admin."
    });
  }
});

module.exports = router;
