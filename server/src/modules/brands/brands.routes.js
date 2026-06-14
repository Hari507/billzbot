import express from "express";
import { requireAuth } from "../../middleware/auth.js";
import { requirePermission } from "../../middleware/rbac.js";
import { asyncHandler } from "../../utils/async-handler.js";
import { brandsController } from "./brands.controller.js";

export const brandsRouter = express.Router();

brandsRouter.get("/", requireAuth, requirePermission("brands.read"), asyncHandler(brandsController.list));
brandsRouter.get("/:id", requireAuth, requirePermission("brands.read"), asyncHandler(brandsController.get));
brandsRouter.post("/", requireAuth, requirePermission("brands.create"), asyncHandler(brandsController.create));
brandsRouter.put("/:id", requireAuth, requirePermission("brands.update"), asyncHandler(brandsController.update));
brandsRouter.delete("/:id", requireAuth, requirePermission("brands.delete"), asyncHandler(brandsController.remove));
