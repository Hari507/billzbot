import { getCurrentUserProfile, loginUser, logoutUser, refreshLogin } from "./auth.service.js";
import { writeAuditLog } from "../../utils/audit.js";

const refreshCookieName = "refreshToken";

function refreshCookieOptions() {
  const cookieSecure = process.env.COOKIE_SECURE === "true";

  return {
    httpOnly: true,
    secure: cookieSecure,
    sameSite: cookieSecure ? "none" : "lax",
    path: "/api/auth",
    maxAge: 30 * 24 * 60 * 60 * 1000,
  };
}

function sendAuthResponse(req, res, result, action) {
  res.cookie(refreshCookieName, result.refreshToken, refreshCookieOptions());
  const payload = { ...result };
  delete payload.refreshToken;
  writeAuditLog(req, action, { userId: result.user.id });
  res.json(payload);
}

export async function login(req, res) {
  const result = await loginUser(req.body);
  sendAuthResponse(req, res, result, "login");
}

export async function refresh(req, res) {
  const result = await refreshLogin({
    refreshToken: req.cookies?.[refreshCookieName] || req.body?.refreshToken,
  });
  sendAuthResponse(req, res, result, "refresh-token");
}

export async function logout(req, res) {
  await logoutUser({
    refreshToken: req.cookies?.[refreshCookieName] || req.body?.refreshToken,
  });
  res.clearCookie(refreshCookieName, refreshCookieOptions());
  writeAuditLog(req, "logout");
  res.status(204).send();
}

export async function me(req, res) {
  const profile = await getCurrentUserProfile(req.user.id);
  res.json(profile);
}
