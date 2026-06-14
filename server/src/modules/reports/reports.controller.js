import {
  currentStockReport,
  dashboardStatsReport,
  expiryAlertsReport,
  lowStockReport,
  paymentSummaryReport,
  salesSummaryReport,
} from "./reports.service.js";
import { paginateArray } from "../../utils/pagination.js";

export async function getCurrentStock(req, res) {
  res.json(paginateArray(await currentStockReport(), req.query));
}

export async function getDashboardStats(req, res) {
  res.json(await dashboardStatsReport(req.user.id));
}

export async function getLowStock(req, res) {
  res.json(paginateArray(await lowStockReport(), req.query));
}

export async function getExpiryAlerts(req, res) {
  res.json(paginateArray(await expiryAlertsReport(req.query.days), req.query));
}

export async function getSalesSummary(req, res) {
  res.json(paginateArray(await salesSummaryReport(), req.query));
}

export async function getPaymentSummary(req, res) {
  res.json(paginateArray(await paymentSummaryReport(), req.query));
}
