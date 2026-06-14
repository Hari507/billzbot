import express from "express";
import { requireAuth } from "../../middleware/auth.js";
import { requirePermission } from "../../middleware/rbac.js";
import { asyncHandler } from "../../utils/async-handler.js";
import {
  getPermissions,
  postPermission,
  putPermission,
  removePermission,
} from "./permissions.controller.js";

export const permissionsRouter = express.Router();

permissionsRouter.get(
  "/",
  requireAuth,
  requirePermission("permissions.read"),
  asyncHandler(getPermissions),
);

permissionsRouter.post(
  "/",
  requireAuth,
  requirePermission("permissions.create"),
  asyncHandler(postPermission),
);

permissionsRouter.put(
  "/:id",
  requireAuth,
  requirePermission("permissions.update"),
  asyncHandler(putPermission),
);

permissionsRouter.delete(
  "/:id",
  requireAuth,
  requirePermission("permissions.delete"),
  asyncHandler(removePermission),
);
