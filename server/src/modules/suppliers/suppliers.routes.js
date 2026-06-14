import express from "express";
import { requireAuth } from "../../middleware/auth.js";
import { requirePermission } from "../../middleware/rbac.js";
import { asyncHandler } from "../../utils/async-handler.js";
import { suppliersController } from "./suppliers.controller.js";

export const suppliersRouter = express.Router();

suppliersRouter.get("/", requireAuth, requirePermission("suppliers.read"), asyncHandler(suppliersController.list));
suppliersRouter.get("/:id", requireAuth, requirePermission("suppliers.read"), asyncHandler(suppliersController.get));
suppliersRouter.post("/", requireAuth, requirePermission("suppliers.create"), asyncHandler(suppliersController.create));
suppliersRouter.put("/:id", requireAuth, requirePermission("suppliers.update"), asyncHandler(suppliersController.update));
suppliersRouter.delete("/:id", requireAuth, requirePermission("suppliers.delete"), asyncHandler(suppliersController.remove));
