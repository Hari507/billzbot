import express from "express";
import {
  setupCompleteSchema,
  setupDatabaseConnectionSchema,
  validateBody,
} from "../../middleware/validate.js";
import { asyncHandler } from "../../utils/async-handler.js";
import {
  setupBusinessDetails,
  setupComplete,
  setupDatabasePrepare,
  setupDatabaseConnectionTest,
  setupStatus,
} from "./setup.controller.js";

export const setupRouter = express.Router();

setupRouter.get("/status", asyncHandler(setupStatus));
setupRouter.post(
  "/database/test",
  validateBody(setupDatabaseConnectionSchema),
  asyncHandler(setupDatabaseConnectionTest),
);
setupRouter.post(
  "/database/prepare",
  validateBody(setupDatabaseConnectionSchema),
  asyncHandler(setupDatabasePrepare),
);
setupRouter.post(
  "/business-details",
  validateBody(setupCompleteSchema),
  asyncHandler(setupBusinessDetails),
);
setupRouter.post(
  "/complete",
  validateBody(setupCompleteSchema),
  asyncHandler(setupComplete),
);
