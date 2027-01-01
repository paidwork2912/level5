import express from "express";
import cors from "cors";
import cookieParser from "cookie-parser";
import helmet from "helmet";
import { rateLimit } from "express-rate-limit";
import { fileURLToPath } from "node:url";
import { resolve } from "node:path";
import { readFile } from "node:fs/promises";
import { config, assertServerConfig } from "./config.js";
import { connectDatabase, disconnectDatabase } from "./db.js";
import { createAuthRouter } from "./modules/auth/index.js";
import { createProtectedAdminRouter, createPublicRouter } from "./modules/api/index.js";
import { registerSeoRoutes, renderSeoHtml } from "./seo.js";
import { attachRequestId, requestContext, writeAuditEvent } from "./audit.js";
import { auditAdminMutations, enforceProductionOrigin, requireTrustedOrigin } from "./security.js";

assertServerConfig();

const app = express();
const allowedOrigins = new Set(config.frontendOrigins);
const distDirectory = fileURLToPath(new URL("../dist/", import.meta.url));
if (config.trustProxy) app.set("trust proxy", 1);

app.disable("x-powered-by");
app.use(attachRequestId);
app.use(enforceProductionOrigin);
app.use(helmet({
  strictTransportSecurity: config.nodeEnv === "production" ? { maxAge: 31_536_000 } : false,
  crossOriginEmbedderPolicy: false,
  contentSecurityPolicy: {
    directives: {
      defaultSrc: ["'self'"],
      scriptSrc: ["'self'", "https://maps.googleapis.com", "https://maps.gstatic.com"],
      scriptSrcAttr: ["'none'"],
      styleSrc: ["'self'", "https://fonts.googleapis.com"],
      styleSrcAttr: ["'unsafe-inline'"],
      imgSrc: ["'self'", "data:", "blob:", "https://maps.gstatic.com", "https://maps.googleapis.com"],
      fontSrc: ["'self'", "data:", "https://fonts.gstatic.com"],
      connectSrc: ["'self'", "https://maps.googleapis.com"],
      frameSrc: ["'self'", "https://www.google.com", "https://maps.google.com"],
      frameAncestors: ["'none'"],
      objectSrc: ["'none'"],
      baseUri: ["'self'"],
      formAction: ["'self'"],
    },
  },
}));
app.use(cors({
  origin(origin, callback) {
    if (!origin || allowedOrigins.has(origin)) return callback(null, true);
    return callback(null, false);
  },
  credentials: true,
  methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
  allowedHeaders: ["Content-Type", "Accept"],
  maxAge: 600,
}));
app.use(express.json({
  limit: "1mb",
  strict: true,
  type: (req) => !/^\/api\/admin\/notices(?:\/|$)/.test(req.path),
}));
app.use("/api/admin/notices", express.json({ limit: "6mb", strict: true }));
app.use(cookieParser());
app.use("/api/uploads", express.static(fileURLToPath(new URL("./uploads/", import.meta.url)), {
  dotfiles: "deny",
  index: false,
  maxAge: "1d",
  setHeaders(res) { res.setHeader("X-Content-Type-Options", "nosniff"); }
}));

app.get("/api/health", (_req, res) => res.json({ status: "ok" }));
app.use("/api", rateLimit({ windowMs: 15 * 60 * 1000, limit: 300, standardHeaders: "draft-8", legacyHeaders: false }));
app.use("/api", createPublicRouter());
app.use("/api/admin", requireTrustedOrigin);
app.use(auditAdminMutations);
app.use("/api/admin", createAuthRouter());
app.use("/api/admin", createProtectedAdminRouter());

app.use("/api", (_req, res) => res.status(404).json({ message: "API route not found." }));
registerSeoRoutes(app);

if (config.nodeEnv === "production") {
  app.use(express.static(distDirectory, { index: false, maxAge: "1h" }));
  app.use(async (req, res, next) => {
    if (req.method !== "GET" || req.path.startsWith("/api/")) return next();
    try {
      const template = await readFile(resolve(distDirectory, "index.html"), "utf8");
      return res.type("html").send(renderSeoHtml(template, req.path, config.publicSiteOrigin || `${req.protocol}://${req.get("host")}`));
    } catch (error) {
      return next(error);
    }
  });
}

app.use((error, _req, res, _next) => {
  const status = Number.isInteger(error?.status) && error.status >= 400 && error.status < 500 ? error.status : 500;
  if (status >= 500) writeAuditEvent("http.server_error", { ...requestContext(_req), status, error: error?.name || "Error", code: error?.code || "INTERNAL" });
  if (res.headersSent) return res.end();
  return res.status(status).json({ message: status === 500 ? "The service could not complete the request." : "The request could not be processed." });
});

try {
  await connectDatabase();
  const server = app.listen(config.port, () => {
    console.log(`Bajirao Patil API listening on port ${config.port}`);
  });
  server.requestTimeout = 60_000;
  server.headersTimeout = 15_000;
  server.keepAliveTimeout = 5_000;
  const shutdown = async () => {
    server.close(async () => {
      await disconnectDatabase();
      process.exit(0);
    });
  };
  process.on("SIGINT", shutdown);
  process.on("SIGTERM", shutdown);
} catch {
  console.error("API startup failed. Check MongoDB connectivity and server configuration.");
  process.exit(1);
}
