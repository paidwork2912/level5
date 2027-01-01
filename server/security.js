import { writeAuditEvent, requestContext } from "./audit.js";
import { config } from "./config.js";

const stateChangingMethods = new Set(["POST", "PUT", "PATCH", "DELETE"]);
const allowedOrigins = new Set(config.frontendOrigins);
if (config.publicSiteOrigin) allowedOrigins.add(config.publicSiteOrigin);

export function requireTrustedOrigin(req, res, next) {
  if (!stateChangingMethods.has(req.method)) return next();
  const origin = req.get("origin");
  if (!origin || !allowedOrigins.has(origin)) {
    writeAuditEvent("security.origin_rejected", { ...requestContext(req), status: 403 });
    return res.status(403).json({ message: "This request origin is not allowed." });
  }
  return next();
}

export function auditAdminMutations(req, res, next) {
  res.on("finish", () => {
    if (!req.path.startsWith("/api/admin/") || !stateChangingMethods.has(req.method)) return;
    writeAuditEvent("admin.api_mutation", {
      ...requestContext(req),
      actor: req.admin?.username || null,
      status: res.statusCode,
      outcome: res.statusCode < 400 ? "success" : "failure",
    });
  });
  next();
}

export function enforceProductionOrigin(req, res, next) {
  if (config.nodeEnv !== "production") return next();
  const canonical = new URL(config.publicSiteOrigin);
  if (String(req.get("host") || "").toLowerCase() !== canonical.host.toLowerCase()) return res.status(421).send("Misdirected request.");
  if (!req.secure) return res.redirect(308, `${config.publicSiteOrigin}${req.originalUrl}`);
  return next();
}
