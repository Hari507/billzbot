import express from "express";
import { requireAuth } from "../../middleware/auth.js";
import { requirePermission } from "../../middleware/rbac.js";
import { asyncHandler } from "../../utils/async-handler.js";
import { customersController } from "./customers.controller.js";

export const customersRouter = express.Router();

customersRouter.get("/", requireAuth, requirePermission("customers.read"), asyncHandler(customersController.list));
customersRouter.get("/:id", requireAuth, requirePermission("customers.read"), asyncHandler(customersController.get));
customersRouter.post("/", requireAuth, requirePermission("customers.create"), asyncHandler(customersController.create));
customersRouter.put("/:id", requireAuth, requirePermission("customers.update"), asyncHandler(customersController.update));
customersRouter.delete("/:id", requireAuth, requirePermission("customers.delete"), asyncHandler(customersController.remove));
