import express from "express";
import { requireAuth } from "../../middleware/auth.js";
import { requirePermission } from "../../middleware/rbac.js";
import { asyncHandler } from "../../utils/async-handler.js";
import {
  getStockReservationRecord,
  listStockReservationRecords,
  postCancelStockReservation,
  postConsumeStockReservation,
  postReleaseStockReservation,
} from "./stock-reservations.controller.js";

export const stockReservationsRouter = express.Router();

stockReservationsRouter.get(
  "/",
  requireAuth,
  requirePermission("stock-reservations.read"),
  asyncHandler(listStockReservationRecords),
);
stockReservationsRouter.post(
  "/:id/release",
  requireAuth,
  requirePermission("stock-reservations.update"),
  asyncHandler(postReleaseStockReservation),
);
stockReservationsRouter.post(
  "/:id/consume",
  requireAuth,
  requirePermission("stock-reservations.update"),
  asyncHandler(postConsumeStockReservation),
);
stockReservationsRouter.post(
  "/:id/cancel",
  requireAuth,
  requirePermission("stock-reservations.update"),
  asyncHandler(postCancelStockReservation),
);
stockReservationsRouter.get(
  "/:id",
  requireAuth,
  requirePermission("stock-reservations.read"),
  asyncHandler(getStockReservationRecord),
);
