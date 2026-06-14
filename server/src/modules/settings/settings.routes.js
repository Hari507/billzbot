import express from "express";
import { requireAuth } from "../../middleware/auth.js";
import { requirePermission } from "../../middleware/rbac.js";
import { asyncHandler } from "../../utils/async-handler.js";
import {
  downloadDatabaseBackup,
  getAppSettings,
  getNumberPreview,
  postDatabaseImport,
  postDatabaseReset,
  putAppSettings,
} from "./settings.controller.js";

export const settingsRouter = express.Router();

settingsRouter.get(
  "/",
  requireAuth,
  requirePermission("settings.read"),
  asyncHandler(getAppSettings),
);

settingsRouter.get(
  "/number-preview",
  requireAuth,
  requirePermission("settings.read"),
  asyncHandler(getNumberPreview),
);

settingsRouter.get(
  "/database/backup",
  requireAuth,
  requirePermission("settings.read"),
  asyncHandler(downloadDatabaseBackup),
);

settingsRouter.post(
  "/database/import",
  requireAuth,
  requirePermission("settings.update"),
  asyncHandler(postDatabaseImport),
);

settingsRouter.post(
  "/database/reset",
  requireAuth,
  requirePermission("settings.update"),
  asyncHandler(postDatabaseReset),
);

settingsRouter.put(
  "/",
  requireAuth,
  requirePermission("settings.update"),
  asyncHandler(putAppSettings),
);
