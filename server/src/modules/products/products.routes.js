import express from "express";
import { requireAuth } from "../../middleware/auth.js";
import { requirePermission } from "../../middleware/rbac.js";
import { asyncHandler } from "../../utils/async-handler.js";
import { productsController } from "./products.controller.js";

export const productsRouter = express.Router();

productsRouter.get("/", requireAuth, requirePermission("products.read"), asyncHandler(productsController.list));
productsRouter.get("/:id", requireAuth, requirePermission("products.read"), asyncHandler(productsController.get));
productsRouter.post("/", requireAuth, requirePermission("products.create"), asyncHandler(productsController.create));
productsRouter.put("/:id", requireAuth, requirePermission("products.update"), asyncHandler(productsController.update));
productsRouter.delete("/:id", requireAuth, requirePermission("products.delete"), asyncHandler(productsController.remove));
