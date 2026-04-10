import { encrypt } from "../src/utils/crypto-utils.js";

const masterKey = process.env.MASTER_KEY;
const secret = process.argv[2];

if (!masterKey) {
  console.error("Error: MASTER_KEY environment variable is not set.");
  console.log("Usage: MASTER_KEY=your-32-char-key node scripts/encrypt-secret.js \"your-secret\"");
  process.exit(1);
}

if (!secret) {
  console.error("Error: No secret provided to encrypt.");
  console.log("Usage: MASTER_KEY=your-32-char-key node scripts/encrypt-secret.js \"your-secret\"");
  process.exit(1);
}

try {
  const encrypted = encrypt(secret, masterKey);
  console.log("\n--- Encrypted Secret ---");
  console.log(`enc:${encrypted}`);
  console.log("------------------------\n");
  console.log("Add the above line (starting with enc:) to your .env file.");
} catch (error) {
  console.error(`Encryption failed: ${error.message}`);
  process.exit(1);
}
