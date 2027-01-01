import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { Router } from "express";
import { rateLimit } from "express-rate-limit";
import { config } from "../../config.js";
import { AdminConfig } from "../../db.js";
import { loginSchema } from "../../validation.js";
import { verifyTotp } from "./totp.js";
import { requestContext, writeAuditEvent } from "../../audit.js";

const loginLimit = rateLimit({ windowMs: 15 * 60 * 1000, limit: 8, standardHeaders: "draft-8", legacyHeaders: false });
const badCredentials = { message: "Username or password is incorrect." };

function createToken(payload, expiresIn) {
  return jwt.sign(payload, config.jwtSecret, { algorithm: "HS256", expiresIn, issuer: "bajirao-patil-api", audience: "bajirao-patil-admin" });
}

function setSessionCookie(res, username) {
  const sessionToken = createToken({ typ: "admin", sub: username }, `${config.sessionSeconds}s`);
  res.cookie(config.cookieName, sessionToken, {
    httpOnly: true,
    secure: config.nodeEnv === "production",
    sameSite: "strict",
    maxAge: config.sessionSeconds * 1000,
    path: "/",
  });
}

export function createAuthRouter() {
  const router = Router();

  router.post("/login", loginLimit, async (req, res, next) => {
    try {
      const parsed = loginSchema.safeParse(req.body);
      if (!parsed.success) return res.status(400).json({ message: "Enter your username and password." });

      const { username, password, totpCode } = parsed.data;
      const configuredAdmin = await AdminConfig.findOne({ username: config.adminUsername }).lean();
      const passwordMatches = await bcrypt.compare(password, config.adminPasswordHash);
      const mfaMatches = verifyTotp(config.adminTotpSecret, totpCode);
      if (username !== config.adminUsername || !passwordMatches || !configuredAdmin || !mfaMatches) {
        writeAuditEvent("auth.login.failure", { ...requestContext(req), status: configuredAdmin ? 401 : 503, reason: !configuredAdmin ? "admin_not_initialized" : !mfaMatches ? "invalid_mfa" : "invalid_credentials" });
        return res.status(configuredAdmin ? 401 : 503).json(configuredAdmin ? badCredentials : { message: "Admin setup is not initialized. Contact the site administrator." });
      }
      setSessionCookie(res, username);
      writeAuditEvent("auth.login.success", { ...requestContext(req), actor: username });
      return res.status(200).json({ authenticated: true, expiresIn: config.sessionSeconds });
    } catch (error) {
      next(error);
    }
  });

  router.post("/logout", (req, res) => {
    res.clearCookie(config.cookieName, {
      httpOnly: true,
      secure: config.nodeEnv === "production",
      sameSite: "strict",
      path: "/",
    });
    writeAuditEvent("auth.logout", { ...requestContext(req) });
    res.status(204).end();
  });

  return router;
}
