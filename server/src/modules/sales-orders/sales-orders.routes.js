import express from "express";
import { requireAuth } from "../../middleware/auth.js";
import { requirePermission } from "../../middleware/rbac.js";
import { asyncHandler } from "../../utils/async-handler.js";
import {
  getSalesOrderById,
  getSalesOrders,
  postConfirmSalesOrder,
  postReleaseSalesOrder,
  postReserveSalesOrder,
  postSalesOrder,
  postSalesOrderItem,
  putSalesOrder,
  removeSalesOrder,
} from "./sales-orders.controller.js";

export const salesOrdersRouter = express.Router();

salesOrdersRouter.get("/", requireAuth, requirePermission("sales-orders.read"), asyncHandler(getSalesOrders));
salesOrdersRouter.get("/:id", requireAuth, requirePermission("sales-orders.read"), asyncHandler(getSalesOrderById));
salesOrdersRouter.post("/", requireAuth, requirePermission("sales-orders.create"), asyncHandler(postSalesOrder));
salesOrdersRouter.put("/:id", requireAuth, requirePermission("sales-orders.update"), asyncHandler(putSalesOrder));
salesOrdersRouter.delete("/:id", requireAuth, requirePermission("sales-orders.delete"), asyncHandler(removeSalesOrder));
salesOrdersRouter.post("/:id/items", requireAuth, requirePermission("sales-orders.update"), asyncHandler(postSalesOrderItem));
salesOrdersRouter.post("/:id/confirm", requireAuth, requirePermission("sales-orders.confirm"), asyncHandler(postConfirmSalesOrder));
salesOrdersRouter.post("/:id/reserve-stock", requireAuth, requirePermission("sales-orders.reserve-stock"), asyncHandler(postReserveSalesOrder));
salesOrdersRouter.post("/:id/release-stock", requireAuth, requirePermission("sales-orders.release-stock"), asyncHandler(postReleaseSalesOrder));
