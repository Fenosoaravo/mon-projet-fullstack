
const crypto = require("crypto");
require("dotenv").config();

// ==========================================
// FLUX SECURE USER LINK
// ==========================================

// Clé secrète indépendante de Fluentia
const SECRET = process.env.FLUX_LINK_SECRET;

if (!SECRET || SECRET.length < 32) {
  throw new Error(
    "FLUX_LINK_SECRET doit contenir au moins 32 caractères."
  );
}

// Génération de la clé AES-256
const ENCRYPTION_KEY = crypto
  .createHash("sha256")
  .update(SECRET)
  .digest();

// Durée de validité : 24 heures
const LINK_EXPIRATION = 24 * 60 * 60;

// ==========================================
// GENERATE SECURE USER LINK
// ==========================================

const generateFluxUserLink = (userId) => {
  if (!Number.isSafeInteger(Number(userId)) || Number(userId) <= 0) {
    throw new Error("Identifiant utilisateur invalide.");
  }

  const now = Math.floor(Date.now() / 1000);

  // Identifiant aléatoire unique
  const uuid = crypto.randomUUID();

  // Données à chiffrer
  const payload = JSON.stringify({
    id: Number(userId),
    uuid,
    purpose: "flux-user-link",
    iat: now,
    exp: now + LINK_EXPIRATION
  });

  // Initialisation AES-256-GCM
  const iv = crypto.randomBytes(12);

  const cipher = crypto.createCipheriv(
    "aes-256-gcm",
    ENCRYPTION_KEY,
    iv
  );

  const encrypted = Buffer.concat([
    cipher.update(payload, "utf8"),
    cipher.final()
  ]);

  const authTag = cipher.getAuthTag();

  // Construction du token alphanumérique sécurisé
  const secureToken = [
    iv.toString("base64url"),
    authTag.toString("base64url"),
    encrypted.toString("base64url")
  ].join(".");

  // URL du frontend
  const frontendUrl = (
    process.env.FRONTEND_URL || "http://localhost:3000"
  ).replace(/\/+$/, "");

  return {
    uuid,
    token: secureToken,
    url: `${frontendUrl}/flux/u/${secureToken}`,
    expiresAt: new Date((now + LINK_EXPIRATION) * 1000).toISOString()
  };
};

// ==========================================
// VERIFY AND DECRYPT SECURE USER LINK
// ==========================================

const verifyFluxUserLink = (token) => {
  try {
    if (
      typeof token !== "string" ||
      token.length === 0 ||
      token.length > 2048
    ) {
      return null;
    }

    const parts = token.split(".");

    if (parts.length !== 3) {
      return null;
    }

    const [ivPart, tagPart, encryptedPart] = parts;

    // Décodage Base64URL
    const iv = Buffer.from(ivPart, "base64url");
    const authTag = Buffer.from(tagPart, "base64url");
    const encrypted = Buffer.from(encryptedPart, "base64url");

    // Vérification des longueurs
    if (
      iv.length !== 12 ||
      authTag.length !== 16 ||
      encrypted.length === 0
    ) {
      return null;
    }

    // Déchiffrement AES-256-GCM
    const decipher = crypto.createDecipheriv(
      "aes-256-gcm",
      ENCRYPTION_KEY,
      iv
    );

    decipher.setAuthTag(authTag);

    const decrypted = Buffer.concat([
      decipher.update(encrypted),
      decipher.final()
    ]);

    const payload = JSON.parse(
      decrypted.toString("utf8")
    );

    const now = Math.floor(Date.now() / 1000);

    // Vérification des données
    if (
      payload.purpose !== "flux-user-link" ||
      !Number.isSafeInteger(payload.id) ||
      payload.id <= 0 ||
      typeof payload.uuid !== "string" ||
      !Number.isSafeInteger(payload.iat) ||
      !Number.isSafeInteger(payload.exp) ||
      payload.exp <= now ||
      payload.exp <= payload.iat ||
      payload.exp - payload.iat > LINK_EXPIRATION
    ) {
      return null;
    }

    return payload;

  } catch (error) {
    return null;
  }
};

// ==========================================
// EXPORT FUNCTIONS
// ==========================================

module.exports = {
  generateFluxUserLink,
  verifyFluxUserLink
};
