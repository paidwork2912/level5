import { randomUUID } from "node:crypto";

export function writeAuditEvent(event, details = {}) {
  const entry = {
    timestamp: new Date().toISOString(),
    event,
    ...details,
  };
  process.stdout.write(`${JSON.stringify(entry)}\n`);
}

export function requestContext(req) {
  return {
    requestId: req.requestId,
    method: req.method,
    path: req.path,
  };
}

export function attachRequestId(req, res, next) {
  req.requestId = randomUUID();
  res.setHeader("X-Request-Id", req.requestId);
  next();
}

