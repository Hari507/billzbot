import express from "express";
import { requireAuth } from "../../middleware/auth.js";
import { requirePermission } from "../../middleware/rbac.js";
import { asyncHandler } from "../../utils/async-handler.js";
import {
  getPurchaseOrderById,
  getPurchaseOrders,
  postPurchaseOrder,
  postPurchaseOrderItem,
  postReceivePurchaseOrder,
  putPurchaseOrder,
  removePurchaseOrder,
} from "./purchase-orders.controller.js";

export const purchaseOrdersRouter = express.Router();

purchaseOrdersRouter.get("/", requireAuth, requirePermission("purchase-orders.read"), asyncHandler(getPurchaseOrders));
purchaseOrdersRouter.get("/:id", requireAuth, requirePermission("purchase-orders.read"), asyncHandler(getPurchaseOrderById));
purchaseOrdersRouter.post("/", requireAuth, requirePermission("purchase-orders.create"), asyncHandler(postPurchaseOrder));
purchaseOrdersRouter.put("/:id", requireAuth, requirePermission("purchase-orders.update"), asyncHandler(putPurchaseOrder));
purchaseOrdersRouter.delete("/:id", requireAuth, requirePermission("purchase-orders.delete"), asyncHandler(removePurchaseOrder));
purchaseOrdersRouter.post("/:id/items", requireAuth, requirePermission("purchase-orders.update"), asyncHandler(postPurchaseOrderItem));
purchaseOrdersRouter.post("/:id/receive", requireAuth, requirePermission("purchase-orders.receive"), asyncHandler(postReceivePurchaseOrder));
