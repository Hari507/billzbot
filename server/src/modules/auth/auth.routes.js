import express from "express";
import rateLimit from "express-rate-limit";
import { requireAuth } from "../../middleware/auth.js";
import { asyncHandler } from "../../utils/async-handler.js";
import { loginSchema, refreshSchema, validateBody } from "../../middleware/validate.js";
import { login, logout, me, refresh } from "./auth.controller.js";

export const authRouter = express.Router();

const loginRateLimit = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 20,
  standardHeaders: true,
  legacyHeaders: false,
  message: { message: "Too many login attempts, please try again later." },
});

const refreshRateLimit = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 300,
  standardHeaders: true,
  legacyHeaders: false,
  message: { message: "Too many session refreshes, please try again later." },
});

authRouter.post("/login", loginRateLimit, validateBody(loginSchema), asyncHandler(login));
authRouter.post("/refresh", refreshRateLimit, validateBody(refreshSchema), asyncHandler(refresh));
authRouter.post("/logout", validateBody(refreshSchema), asyncHandler(logout));
authRouter.get("/me", requireAuth, asyncHandler(me));
