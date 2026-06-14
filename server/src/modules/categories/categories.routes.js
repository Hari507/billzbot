import express from "express";
import { requireAuth } from "../../middleware/auth.js";
import { requirePermission } from "../../middleware/rbac.js";
import { asyncHandler } from "../../utils/async-handler.js";
import { categoriesController } from "./categories.controller.js";

export const categoriesRouter = express.Router();

categoriesRouter.get("/", requireAuth, requirePermission("categories.read"), asyncHandler(categoriesController.list));
categoriesRouter.get("/:id", requireAuth, requirePermission("categories.read"), asyncHandler(categoriesController.get));
categoriesRouter.post("/", requireAuth, requirePermission("categories.create"), asyncHandler(categoriesController.create));
categoriesRouter.put("/:id", requireAuth, requirePermission("categories.update"), asyncHandler(categoriesController.update));
categoriesRouter.delete("/:id", requireAuth, requirePermission("categories.delete"), asyncHandler(categoriesController.remove));
