import express from "express";
import { requireAuth } from "../../middleware/auth.js";
import { requirePermission } from "../../middleware/rbac.js";
import { asyncHandler } from "../../utils/async-handler.js";
import { getInventoryTransactions } from "./inventory-transactions.controller.js";

export const inventoryTransactionsRouter = express.Router();

inventoryTransactionsRouter.get("/", requireAuth, requirePermission("inventory-transactions.read"), asyncHandler(getInventoryTransactions));
