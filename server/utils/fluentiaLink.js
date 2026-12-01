// server/utils/fluentiaLink
const crypto = require("crypto");

// ==========================================
// FLUENTIA SECURE LINK GENERATOR
// ==========================================
require("dotenv").config();
// Clé secrète de chiffrement
const SECRET = process.env.FLUENTIA_LINK_SECRET;

if (!SECRET || SECRET.length < 32) {
  throw new Error(
    "FLUENTIA_LINK_SECRET doit contenir au moins 32 caractères."
  );
}

// Générer une clé AES-256 à partir du secret
const ENCRYPTION_KEY = crypto
  .createHash("sha256")
  .update(SECRET)
  .digest();

// ==========================================
// GENERATE NEW USER LINK
// ==========================================

const generateFluentiaLink = (userId) => {
  const now = Math.floor(Date.now() / 1000);

  // Identifiant unique aléatoire
  const uuid = crypto.randomUUID();

  // Données à protéger
  const payload = JSON.stringify({
    id: userId,
    uuid,
    purpose: "fluentia-user-link",
    iat: now,
    exp: now + 86400
  });

  // AES-256-GCM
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

  // Format : IV.TAG.DATA
  const secureToken = [
    iv.toString("base64url"),
    authTag.toString("base64url"),
    encrypted.toString("base64url")
  ].join(".");

  const frontendUrl = (
    process.env.FRONTEND_URL || "http://localhost:3000"
  ).replace(/\/+$/, "");

  return {
    uuid,
    token: secureToken,
    url: `${frontendUrl}/fluentia#home/u/${secureToken}`
  };
};

// ==========================================
// VERIFY AND DECRYPT USER LINK
// ==========================================

const verifyFluentiaLink = (token) => {
  try {
    const parts = token.split(".");

    if (parts.length !== 3) {
      return null;
    }

    const [ivPart, tagPart, encryptedPart] = parts;

    const iv = Buffer.from(ivPart, "base64url");
    const authTag = Buffer.from(tagPart, "base64url");
    const encrypted = Buffer.from(encryptedPart, "base64url");

    if (
      iv.length !== 12 ||
      authTag.length !== 16 ||
      encrypted.length === 0
    ) {
      return null;
    }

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

    const payload = JSON.parse(decrypted.toString("utf8"));

    const now = Math.floor(Date.now() / 1000);

    if (
      payload.purpose !== "fluentia-user-link" ||
      !Number.isSafeInteger(payload.id) ||
      payload.id <= 0 ||
      typeof payload.uuid !== "string" ||
      payload.exp <= now
    ) {
      return null;
    }

    return payload;

  } catch (error) {
    return null;
  }
};

module.exports = {
  generateFluentiaLink,
  verifyFluentiaLink
};