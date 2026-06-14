import express from "express";
import { requireAuth } from "../../middleware/auth.js";
import { requirePermission } from "../../middleware/rbac.js";
import { asyncHandler } from "../../utils/async-handler.js";
import { serializedItemsController } from "./serialized-items.controller.js";

export const serializedItemsRouter = express.Router();

serializedItemsRouter.get("/", requireAuth, requirePermission("serialized-items.read"), asyncHandler(serializedItemsController.list));
serializedItemsRouter.get("/:id", requireAuth, requirePermission("serialized-items.read"), asyncHandler(serializedItemsController.get));
serializedItemsRouter.post("/", requireAuth, requirePermission("serialized-items.create"), asyncHandler(serializedItemsController.create));
serializedItemsRouter.put("/:id", requireAuth, requirePermission("serialized-items.update"), asyncHandler(serializedItemsController.update));
serializedItemsRouter.delete("/:id", requireAuth, requirePermission("serialized-items.delete"), asyncHandler(serializedItemsController.remove));
