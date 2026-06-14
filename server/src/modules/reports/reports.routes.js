import express from "express";
import { requireAuth } from "../../middleware/auth.js";
import { requirePermission } from "../../middleware/rbac.js";
import { asyncHandler } from "../../utils/async-handler.js";
import { getCurrentStock, getDashboardStats, getExpiryAlerts, getLowStock, getPaymentSummary, getSalesSummary } from "./reports.controller.js";

export const reportsRouter = express.Router();

reportsRouter.get("/dashboard", requireAuth, asyncHandler(getDashboardStats));
reportsRouter.get("/current-stock", requireAuth, requirePermission("reports.read"), asyncHandler(getCurrentStock));
reportsRouter.get("/low-stock", requireAuth, requirePermission("reports.read"), asyncHandler(getLowStock));
reportsRouter.get("/expiry-alerts", requireAuth, requirePermission("reports.read"), asyncHandler(getExpiryAlerts));
reportsRouter.get("/sales-summary", requireAuth, requirePermission("reports.read"), asyncHandler(getSalesSummary));
reportsRouter.get("/payment-summary", requireAuth, requirePermission("reports.read"), asyncHandler(getPaymentSummary));
