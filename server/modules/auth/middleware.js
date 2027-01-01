import jwt from "jsonwebtoken";
import { config } from "../../config.js";

export function requireAdmin(req, res, next) {
  const token = req.cookies?.[config.cookieName];
  if (!token) return res.status(401).json({ message: "Admin sign-in required." });
  try {
    const payload = jwt.verify(token, config.jwtSecret, {
      algorithms: ["HS256"],
      issuer: "bajirao-patil-api",
      audience: "bajirao-patil-admin",
    });
    if (payload.typ !== "admin" || payload.sub !== config.adminUsername) {
      return res.status(401).json({ message: "Admin sign-in required." });
    }
    req.admin = { username: payload.sub };
    return next();
  } catch {
    return res.status(401).json({ message: "Admin session expired. Sign in again." });
  }
}
