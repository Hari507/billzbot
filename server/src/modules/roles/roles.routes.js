import express from "express";
import { requireAuth } from "../../middleware/auth.js";
import { requirePermission } from "../../middleware/rbac.js";
import { asyncHandler } from "../../utils/async-handler.js";
import {
  getRoles,
  postRole,
  putRole,
  removeRole,
} from "./roles.controller.js";

export const rolesRouter = express.Router();

rolesRouter.get(
  "/",
  requireAuth,
  requirePermission("roles.read"),
  asyncHandler(getRoles),
);

rolesRouter.post(
  "/",
  requireAuth,
  requirePermission("roles.create"),
  asyncHandler(postRole),
);

rolesRouter.put(
  "/:id",
  requireAuth,
  requirePermission("roles.update"),
  asyncHandler(putRole),
);

rolesRouter.delete(
  "/:id",
  requireAuth,
  requirePermission("roles.delete"),
  asyncHandler(removeRole),
);
