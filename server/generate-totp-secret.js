import { randomBytes } from "node:crypto";
import { readFileSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

const alphabet = "ABCDEFGHIJKLMNOPQRSTUVWXYZ234567";
function encodeBase32(bytes) {
  let output = "";
  let bits = "";
  for (const byte of bytes) bits += byte.toString(2).padStart(8, "0");
  for (let offset = 0; offset < bits.length; offset += 5) {
    output += alphabet[parseInt(bits.slice(offset, offset + 5).padEnd(5, "0"), 2)];
  }
  return output;
}

const secret = encodeBase32(randomBytes(20));
const account = process.env.ADMIN_USERNAME || "site-admin";
const issuer = "Bajirao Patil Website Admin";
const uri = `otpauth://totp/${encodeURIComponent(`${issuer}:${account}`)}?secret=${secret}&issuer=${encodeURIComponent(issuer)}&algorithm=SHA1&digits=6&period=30`;
if (process.argv.includes("--write-local-env")) {
  const envPath = fileURLToPath(new URL("../.env", import.meta.url));
  let content = readFileSync(envPath, "utf8");
  const setting = `ADMIN_TOTP_SECRET="${secret}"`;
  if (/^ADMIN_TOTP_SECRET=.*$/m.test(content)) content = content.replace(/^ADMIN_TOTP_SECRET=.*$/m, setting);
  else content = `${content.replace(/\s*$/, "")}\n${setting}\n`;
  writeFileSync(envPath, content);
  console.log("Generated and stored a fresh ADMIN_TOTP_SECRET in the ignored local .env file.");
  console.log("Secret was not printed. Set up your authenticator by reading ADMIN_TOTP_SECRET directly from .env.");
} else {
  console.log("Add this account to an authenticator app, then store the secret in ADMIN_TOTP_SECRET.");
  console.log(`Secret: ${secret}`);
  console.log(`Provisioning URI: ${uri}`);
  console.log("Keep this secret private. Do not commit it or paste it into support tickets.");
}
