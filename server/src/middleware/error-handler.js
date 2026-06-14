import {
  DatabaseError,
  ForeignKeyConstraintError,
  UniqueConstraintError,
  ValidationError,
} from "sequelize";

export function notFoundHandler(req, res) {
  res.status(404).json({ message: `Route not found: ${req.method} ${req.originalUrl}` });
}

export function errorHandler(error, req, res, next) {
  if (res.headersSent) {
    return next(error);
  }

  if (error instanceof UniqueConstraintError) {
    return res.status(409).json({ message: "Resource already exists" });
  }

  if (error instanceof ForeignKeyConstraintError) {
    return res.status(400).json({ message: "Referenced record does not exist" });
  }

  if (error instanceof ValidationError) {
    return res.status(422).json({
      message: "Validation failed",
      errors: error.errors.map((item) => ({
        field: item.path,
        message: item.message,
      })),
    });
  }

  if (error instanceof DatabaseError && error.parent?.code === "ER_CHECK_CONSTRAINT_VIOLATED") {
    return res.status(400).json({ message: "Request violates database rules" });
  }

  if (
    error instanceof DatabaseError &&
    ["ER_NO_REFERENCED_ROW_2", "ER_ROW_IS_REFERENCED_2"].includes(
      error.parent?.code,
    )
  ) {
    return res.status(400).json({ message: "Referenced record does not exist" });
  }

  const statusCode = error.statusCode || 500;
  const payload = { message: error.message || "Internal server error" };

  if (error.details) {
    payload.details = error.details;
  }

  if (statusCode >= 500 && !error.expose) {
    console.error(error);
    payload.message = "Internal server error";
  }

  res.status(statusCode).json(payload);
}
