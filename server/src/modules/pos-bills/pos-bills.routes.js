import express from "express";
import { requireAuth } from "../../middleware/auth.js";
import { requirePermission } from "../../middleware/rbac.js";
import { asyncHandler } from "../../utils/async-handler.js";
import {
  getHeldPosBills,
  getPosBills,
  postCancelPosBill,
  postCancelPosBillDraft,
  postHoldPosBill,
  postPosBill,
  removeHeldPosBill,
} from "./pos-bills.controller.js";

export const posBillsRouter = express.Router();

posBillsRouter.get(
  "/",
  requireAuth,
  requirePermission("invoices.read"),
  asyncHandler(getPosBills),
);

posBillsRouter.get(
  "/held",
  requireAuth,
  requirePermission("invoices.read"),
  asyncHandler(getHeldPosBills),
);

posBillsRouter.post(
  "/hold",
  requireAuth,
  requirePermission("invoices.create"),
  asyncHandler(postHoldPosBill),
);

posBillsRouter.post(
  "/cancel",
  requireAuth,
  requirePermission("invoices.create"),
  asyncHandler(postCancelPosBillDraft),
);

posBillsRouter.post(
  "/:id/cancel",
  requireAuth,
  requirePermission("invoices.update"),
  asyncHandler(postCancelPosBill),
);

posBillsRouter.delete(
  "/held/:id",
  requireAuth,
  requirePermission("invoices.delete"),
  asyncHandler(removeHeldPosBill),
);

posBillsRouter.post(
  "/",
  requireAuth,
  requirePermission("invoices.create"),
  asyncHandler(postPosBill),
);
