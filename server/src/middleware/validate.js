import { z } from "zod";

export const loginSchema = z.object({
  email: z.string().email().max(190),
  password: z.string().min(1).max(255),
});

export const refreshSchema = z.object({
  refreshToken: z.string().min(20).max(255).optional(),
});

export const setupDatabaseConnectionSchema = z.object({
  host: z.string().trim().min(1).max(255),
  port: z.coerce.number().int().min(1).max(65535),
  databaseName: z.string().trim().min(1).max(64),
  username: z.string().trim().min(1).max(255),
  password: z.string().max(255).optional().default(""),
  jwtSecret: z.string().trim().min(32).max(255),
});

export const setupCompleteSchema = z.object({
  databaseDetails: setupDatabaseConnectionSchema,
  businessDetails: z.object({
    shopName: z.string().trim().min(2).max(160),
    branchName: z.string().trim().min(2).max(120),
    phoneNumber: z.string().trim().min(7).max(30),
    address: z.string().trim().min(10).max(300),
  }),
});

export function validateBody(schema) {
  return (req, res, next) => {
    const result = schema.safeParse(req.body || {});

    if (!result.success) {
      return res.status(400).json({
        message: "Validation failed",
        errors: result.error.issues.map((issue) => ({
          field: issue.path.join("."),
          message: issue.message,
        })),
      });
    }

    req.body = result.data;
    next();
  };
}

export function sanitizeListQuery(req, res, next) {
  if (req.method !== "GET") {
    return next();
  }

  const page = Math.max(1, Number.parseInt(req.query.page, 10) || 1);
  const limit = Math.min(Math.max(1, Number.parseInt(req.query.limit, 10) || 20), 100);
  const search = String(req.query.search || req.query.q || "")
    .trim()
    .replace(/[%_]/g, "\\$&")
    .slice(0, 100);

  req.query.page = String(page);
  req.query.limit = String(limit);
  if (search) {
    req.query.search = search;
    req.query.q = search;
  } else {
    delete req.query.search;
    delete req.query.q;
  }

  next();
}
