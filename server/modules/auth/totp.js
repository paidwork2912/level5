import { createHmac, timingSafeEqual } from "node:crypto";

function decodeBase32(value) {
  const alphabet = "ABCDEFGHIJKLMNOPQRSTUVWXYZ234567";
  const clean = String(value).toUpperCase().replace(/[=\s-]/g, "");
  let bits = "";
  for (const char of clean) {
    const index = alphabet.indexOf(char);
    if (index < 0) throw new Error("Invalid base32 TOTP secret.");
    bits += index.toString(2).padStart(5, "0");
  }
  const bytes = [];
  for (let offset = 0; offset + 8 <= bits.length; offset += 8) bytes.push(parseInt(bits.slice(offset, offset + 8), 2));
  return Buffer.from(bytes);
}

function codeAt(secretBytes, counter) {
  const message = Buffer.alloc(8);
  message.writeBigUInt64BE(BigInt(counter));
  const digest = createHmac("sha1", secretBytes).update(message).digest();
  const offset = digest[digest.length - 1] & 0x0f;
  const binary = (digest.readUInt32BE(offset) & 0x7fffffff) % 1_000_000;
  return String(binary).padStart(6, "0");
}

export function verifyTotp(secret, submitted, now = Date.now()) {
  if (!/^\d{6}$/.test(String(submitted || ""))) return false;
  let secretBytes;
  try { secretBytes = decodeBase32(secret); } catch { return false; }
  if (secretBytes.length < 20) return false;
  const supplied = Buffer.from(String(submitted));
  const currentCounter = Math.floor(now / 30_000);
  for (let drift = -1; drift <= 1; drift += 1) {
    const expected = Buffer.from(codeAt(secretBytes, currentCounter + drift));
    if (timingSafeEqual(supplied, expected)) return true;
  }
  return false;
}
