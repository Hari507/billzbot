export function getMainAdminEmail() {
  return (process.env.ADMIN_EMAIL || "admin@example.com").trim().toLowerCase();
}

export function isMainAdminEmail(email) {
  return String(email || "").trim().toLowerCase() === getMainAdminEmail();
}
