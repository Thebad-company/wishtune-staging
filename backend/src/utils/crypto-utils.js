import crypto from "node:crypto";

const ALGORITHM = "aes-256-gcm";
const IV_LENGTH = 12;
const TAG_LENGTH = 16;

/**
 * Encrypts a string using a master key.
 * @param {string} text - The plain text to encrypt.
 * @param {string} masterKey - A 32-character string.
 * @returns {string} - Encrypted string in format: iv:authTag:encryptedContent
 */
export const encrypt = (text, masterKey) => {
  if (!masterKey || masterKey.length !== 32) {
    throw new Error("Master key must be exactly 32 characters long");
  }

  const iv = crypto.randomBytes(IV_LENGTH);
  const cipher = crypto.createCipheriv(ALGORITHM, Buffer.from(masterKey), iv);
  
  let encrypted = cipher.update(text, "utf8", "hex");
  encrypted += cipher.final("hex");
  
  const authTag = cipher.getAuthTag().toString("hex");

  return `${iv.toString("hex")}:${authTag}:${encrypted}`;
};

/**
 * Decrypts a string using a master key.
 * @param {string} encryptedText - Formated iv:authTag:encryptedContent
 * @param {string} masterKey - A 32-character string.
 * @returns {string} - The decrypted plain text.
 */
export const decrypt = (encryptedText, masterKey) => {
  if (!masterKey || masterKey.length !== 32) {
    throw new Error("Master key must be exactly 32 characters long for decryption");
  }

  const [ivHex, tagHex, contentHex] = encryptedText.split(":");
  
  if (!ivHex || !tagHex || !contentHex) {
    throw new Error("Invalid encrypted text format");
  }

  const decipher = crypto.createDecipheriv(
    ALGORITHM,
    Buffer.from(masterKey),
    Buffer.from(ivHex, "hex"),
  );
  
  decipher.setAuthTag(Buffer.from(tagHex, "hex"));

  let decrypted = decipher.update(contentHex, "hex", "utf8");
  decrypted += decipher.final("utf8");

  return decrypted;
};
