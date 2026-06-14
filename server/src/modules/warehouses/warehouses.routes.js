import express from "express";
import { requireAuth } from "../../middleware/auth.js";
import { requirePermission } from "../../middleware/rbac.js";
import { asyncHandler } from "../../utils/async-handler.js";
import { warehousesController } from "./warehouses.controller.js";

export const warehousesRouter = express.Router();

warehousesRouter.get("/", requireAuth, requirePermission("warehouses.read"), asyncHandler(warehousesController.list));
warehousesRouter.get("/:id", requireAuth, requirePermission("warehouses.read"), asyncHandler(warehousesController.get));
warehousesRouter.post("/", requireAuth, requirePermission("warehouses.create"), asyncHandler(warehousesController.create));
warehousesRouter.put("/:id", requireAuth, requirePermission("warehouses.update"), asyncHandler(warehousesController.update));
warehousesRouter.delete("/:id", requireAuth, requirePermission("warehouses.delete"), asyncHandler(warehousesController.remove));
