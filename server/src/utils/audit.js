import { AuditLog } from "../db/models/index.js";

export async function writeAuditLog(req, action, metadata = {}) {
  await AuditLog.create({
    userId: req.user?.id || metadata.userId || null,
    action,
    method: req.method,
    path: req.originalUrl || req.url,
    statusCode: req.res?.statusCode,
    ipAddress: req.ip,
    userAgent: req.get?.("user-agent"),
    metadata,
  }).catch((error) => {
    console.error("Audit log failed", error);
  });
}

export function auditRequests(req, res, next) {
  res.on("finish", () => {
    if (req.method === "DELETE" && res.statusCode >= 200 && res.statusCode < 400) {
      writeAuditLog(req, "delete", {
        params: req.params,
      });
    }
  });

  next();
}
