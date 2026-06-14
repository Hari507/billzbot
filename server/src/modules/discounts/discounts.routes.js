import express from "express";
import { requireAuth } from "../../middleware/auth.js";
import { requirePermission } from "../../middleware/rbac.js";
import { asyncHandler } from "../../utils/async-handler.js";
import { discountsController } from "./discounts.controller.js";

export const discountsRouter = express.Router();

discountsRouter.get("/", requireAuth, requirePermission("discounts.read"), asyncHandler(discountsController.list));
discountsRouter.get("/:id", requireAuth, requirePermission("discounts.read"), asyncHandler(discountsController.get));
discountsRouter.post("/", requireAuth, requirePermission("discounts.create"), asyncHandler(discountsController.create));
discountsRouter.put("/:id", requireAuth, requirePermission("discounts.update"), asyncHandler(discountsController.update));
discountsRouter.delete("/:id", requireAuth, requirePermission("discounts.delete"), asyncHandler(discountsController.remove));
