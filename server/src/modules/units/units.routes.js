import express from "express";
import { requireAuth } from "../../middleware/auth.js";
import { requirePermission } from "../../middleware/rbac.js";
import { asyncHandler } from "../../utils/async-handler.js";
import { unitsController } from "./units.controller.js";

export const unitsRouter = express.Router();

unitsRouter.get("/", requireAuth, requirePermission("units.read"), asyncHandler(unitsController.list));
unitsRouter.get("/:id", requireAuth, requirePermission("units.read"), asyncHandler(unitsController.get));
unitsRouter.post("/", requireAuth, requirePermission("units.create"), asyncHandler(unitsController.create));
unitsRouter.put("/:id", requireAuth, requirePermission("units.update"), asyncHandler(unitsController.update));
unitsRouter.delete("/:id", requireAuth, requirePermission("units.delete"), asyncHandler(unitsController.remove));
