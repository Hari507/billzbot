import express from "express";
import { requireAuth } from "../../middleware/auth.js";
import { requirePermission } from "../../middleware/rbac.js";
import { asyncHandler } from "../../utils/async-handler.js";
import { productBatchesController } from "./product-batches.controller.js";

export const productBatchesRouter = express.Router();

productBatchesRouter.get("/", requireAuth, requirePermission("product-batches.read"), asyncHandler(productBatchesController.list));
productBatchesRouter.get("/:id", requireAuth, requirePermission("product-batches.read"), asyncHandler(productBatchesController.get));
productBatchesRouter.post("/", requireAuth, requirePermission("product-batches.create"), asyncHandler(productBatchesController.create));
productBatchesRouter.put("/:id", requireAuth, requirePermission("product-batches.update"), asyncHandler(productBatchesController.update));
productBatchesRouter.delete("/:id", requireAuth, requirePermission("product-batches.delete"), asyncHandler(productBatchesController.remove));
