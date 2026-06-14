import express from "express";
import { requireAuth } from "../../middleware/auth.js";
import { requirePermission } from "../../middleware/rbac.js";
import { asyncHandler } from "../../utils/async-handler.js";
import {
  getInventory,
  postAdjustment,
  postConsume,
  postReceive,
  postRelease,
  postReserve,
  postTransfer,
} from "./inventory.controller.js";

export const inventoryRouter = express.Router();

inventoryRouter.get("/", requireAuth, requirePermission("inventory.read"), asyncHandler(getInventory));
inventoryRouter.get("/available", requireAuth, requirePermission("inventory.read"), asyncHandler(getInventory));
inventoryRouter.post("/adjust", requireAuth, requirePermission("inventory.adjust"), asyncHandler(postAdjustment));
inventoryRouter.post("/receive", requireAuth, requirePermission("inventory.receive"), asyncHandler(postReceive));
inventoryRouter.post("/reserve", requireAuth, requirePermission("inventory.reserve"), asyncHandler(postReserve));
inventoryRouter.post("/release", requireAuth, requirePermission("inventory.reserve"), asyncHandler(postRelease));
inventoryRouter.post("/consume", requireAuth, requirePermission("inventory.adjust"), asyncHandler(postConsume));
inventoryRouter.post("/transfer", requireAuth, requirePermission("inventory.transfer"), asyncHandler(postTransfer));
