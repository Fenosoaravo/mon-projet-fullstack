// server/middleware/authMiddleware

const jwt = require("jsonwebtoken");

const verifyToken = (req, res, next) => {
  try {
    if (!process.env.JWT_SECRET) {
      console.error("JWT_SECRET est absent du fichier .env");

      return res.status(500).json({
        success: false,
        message: "Configuration de sécurité indisponible."
      });
    }

    const authorization = req.headers.authorization;

    if (!authorization) {
      return res.status(401).json({
        success: false,
        message: "Authentification requise."
      });
    }

    const match = authorization.match(/^Bearer\s+(\S+)$/i);

    if (!match) {
      return res.status(401).json({
        success: false,
        message: "Format du token invalide."
      });
    }

    const decoded = jwt.verify(
      match[1],
      process.env.JWT_SECRET
    );

    if (!decoded.id) {
      return res.status(401).json({
        success: false,
        message: "Token invalide."
      });
    }

    req.user = decoded;

    return next();

  } catch (error) {
    const message =
      error.name === "TokenExpiredError"
        ? "Votre session a expiré."
        : "Votre session est invalide.";

    return res.status(401).json({
      success: false,
      message
    });
  }
};

module.exports = verifyToken;
