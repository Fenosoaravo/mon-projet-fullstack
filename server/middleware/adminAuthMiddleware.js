
// server/middleware/adminAuthMiddleware.js


const jwt = require("jsonwebtoken");

const dbModule = require("../config/fluentiaDb");

const fluentiaDb =
  dbModule.fluentiaDb || dbModule.default || dbModule;

const db =
  typeof fluentiaDb.promise === "function"
    ? fluentiaDb.promise()
    : fluentiaDb;

// ==========================================
// FLUENTIA ADMIN AUTH MIDDLEWARE
// ==========================================

const adminAuthMiddleware = async (req, res, next) => {
  try {
    const JWT_SECRET = process.env.JWT_SECRET;

    if (!JWT_SECRET) {
      console.error("JWT_SECRET missing.");

      return res.status(500).json({
        success: false,
        message: "Configuration de sécurité indisponible."
      });
    }

    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      return res.status(401).json({
        success: false,
        message: "Authentification administrateur requise."
      });
    }

    const token = authHeader.slice(7).trim();

    if (!token) {
      return res.status(401).json({
        success: false,
        message: "Token administrateur manquant."
      });
    }

    // Vérifier le JWT
    const decoded = jwt.verify(token, JWT_SECRET, {
      issuer: "Fluentia"
    });

    // Refuser les tokens étudiants et les challenges OTP
    if (
      decoded.role !== "admin" ||
      decoded.purpose ||
      !Number.isInteger(Number(decoded.id)) ||
      Number(decoded.id) <= 0
    ) {
      return res.status(403).json({
        success: false,
        message: "Accès réservé aux administrateurs."
      });
    }

    // Vérifier l'administrateur directement dans MySQL
    const [admins] = await db.execute(
      `SELECT id, email, is_active
       FROM fluentia_admins
       WHERE id = ?
       LIMIT 1`,
      [decoded.id]
    );

    if (!admins.length || Number(admins[0].is_active) !== 1) {
      return res.status(403).json({
        success: false,
        message: "Compte administrateur inexistant ou désactivé."
      });
    }

    // Ajouter l'identité administrateur à la requête
    req.admin = {
      id: admins[0].id,
      email: admins[0].email,
      role: "admin"
    };

    return next();

  } catch (error) {
    if (
      error.name === "TokenExpiredError" ||
      error.name === "JsonWebTokenError" ||
      error.name === "NotBeforeError"
    ) {
      return res.status(401).json({
        success: false,
        message: "Session administrateur invalide ou expirée."
      });
    }

    console.error(
      "FLUENTIA ADMIN AUTH ERROR:",
      error.message
    );

    return res.status(500).json({
      success: false,
      message: "Erreur de vérification de sécurité."
    });
  }
};

module.exports = adminAuthMiddleware;
