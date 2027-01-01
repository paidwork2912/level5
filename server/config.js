import "dotenv/config";

const splitOrigins = (value) => String(value || "")
  .split(",")
  .map((origin) => origin.trim())
  .filter(Boolean);

export const config = Object.freeze({
  nodeEnv: process.env.NODE_ENV || "development",
  port: Number(process.env.PORT || 4000),
  mongoUri: process.env.MONGODB_URI || "",
  frontendOrigins: splitOrigins(process.env.FRONTEND_ORIGINS || "http://localhost:5173"),
  trustProxy: process.env.TRUST_PROXY === "true",
  publicSiteOrigin: process.env.PUBLIC_SITE_ORIGIN || "",
  adminUsername: process.env.ADMIN_USERNAME || "",
  adminPasswordHash: process.env.ADMIN_PASSWORD_HASH || "",
  adminTotpSecret: process.env.ADMIN_TOTP_SECRET || "",
  jwtSecret: process.env.JWT_SECRET || "",
  cookieName: process.env.NODE_ENV === "production" ? "__Host-bp_admin_session" : "bp_admin_session",
  sessionSeconds: 30 * 60,
});

export function assertServerConfig() {
  const missing = [
    ["MONGODB_URI", config.mongoUri],
    ["ADMIN_USERNAME", config.adminUsername],
    ["ADMIN_PASSWORD_HASH", config.adminPasswordHash],
    ["ADMIN_TOTP_SECRET", config.adminTotpSecret],
    ["JWT_SECRET", config.jwtSecret],
  ].filter(([, value]) => !value).map(([name]) => name);

  if (config.jwtSecret && config.jwtSecret.length < 32) {
    throw new Error("JWT_SECRET must be at least 32 characters.");
  }
  if (config.adminPasswordHash && !/^\$2[aby]\$/.test(config.adminPasswordHash)) {
    throw new Error("ADMIN_PASSWORD_HASH must be a bcrypt hash.");
  }
  if (!/^[A-Z2-7]{32,}$/i.test(config.adminTotpSecret)) {
    throw new Error("ADMIN_TOTP_SECRET must be a base32 authenticator secret of at least 20 bytes.");
  }
  for (const origin of config.frontendOrigins) {
    let parsedOrigin;
    try { parsedOrigin = new URL(origin); } catch {}
    if (!parsedOrigin || !["http:", "https:"].includes(parsedOrigin.protocol) || parsedOrigin.origin !== origin) {
      throw new Error(`FRONTEND_ORIGINS entries must be exact origins without paths: ${origin}`);
    }
  }
  if (config.nodeEnv === "production") {
    let publicOrigin;
    try { publicOrigin = new URL(config.publicSiteOrigin); } catch {}
    if (!publicOrigin || publicOrigin.protocol !== "https:" || publicOrigin.origin !== config.publicSiteOrigin) {
      throw new Error("PUBLIC_SITE_ORIGIN must be the canonical HTTPS origin without a path or trailing slash in production.");
    }
    if (!config.frontendOrigins.includes(config.publicSiteOrigin)) {
      throw new Error("FRONTEND_ORIGINS must include PUBLIC_SITE_ORIGIN in production.");
    }
  }
  if (missing.length) {
    throw new Error(`Missing server configuration: ${missing.join(", ")}. Copy .env.example to .env and set these values.`);
  }
}
