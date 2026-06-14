import express from "express";
import { requireAuth } from "../../middleware/auth.js";
import { requirePermission } from "../../middleware/rbac.js";
import { asyncHandler } from "../../utils/async-handler.js";
import {
  getUsers,
  postUser,
  putUser,
  removeUser,
} from "./users.controller.js";

export const usersRouter = express.Router();

usersRouter.get(
  "/",
  requireAuth,
  requirePermission("users.read"),
  asyncHandler(getUsers),
);

usersRouter.post(
  "/",
  requireAuth,
  requirePermission("users.create"),
  asyncHandler(postUser),
);

usersRouter.put(
  "/:id",
  requireAuth,
  requirePermission("users.update"),
  asyncHandler(putUser),
);

usersRouter.delete(
  "/:id",
  requireAuth,
  requirePermission("users.delete"),
  asyncHandler(removeUser),
);
