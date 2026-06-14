import express from "express";
import { requireAuth } from "../../middleware/auth.js";
import { requirePermission } from "../../middleware/rbac.js";
import { asyncHandler } from "../../utils/async-handler.js";
import {
  getInvoiceById,
  getInvoices,
  postConfirmInvoice,
  postHoldInvoice,
  postInvoice,
  postInvoiceItem,
  postInvoicePayment,
  postRefundInvoice,
  putInvoice,
  removeInvoice,
} from "./invoices.controller.js";

export const invoicesRouter = express.Router();

invoicesRouter.get("/", requireAuth, requirePermission("invoices.read"), asyncHandler(getInvoices));
invoicesRouter.get("/:id", requireAuth, requirePermission("invoices.read"), asyncHandler(getInvoiceById));
invoicesRouter.post("/", requireAuth, requirePermission("invoices.create"), asyncHandler(postInvoice));
invoicesRouter.put("/:id", requireAuth, requirePermission("invoices.update"), asyncHandler(putInvoice));
invoicesRouter.delete("/:id", requireAuth, requirePermission("invoices.delete"), asyncHandler(removeInvoice));
invoicesRouter.post("/:id/items", requireAuth, requirePermission("invoices.update"), asyncHandler(postInvoiceItem));
invoicesRouter.post("/:id/confirm", requireAuth, requirePermission("invoices.confirm"), asyncHandler(postConfirmInvoice));
invoicesRouter.post("/:id/hold", requireAuth, requirePermission("invoices.hold"), asyncHandler(postHoldInvoice));
invoicesRouter.post("/:id/payments", requireAuth, requirePermission("invoice-payments.create"), asyncHandler(postInvoicePayment));
invoicesRouter.post("/:id/refund", requireAuth, requirePermission("invoices.refund"), asyncHandler(postRefundInvoice));
