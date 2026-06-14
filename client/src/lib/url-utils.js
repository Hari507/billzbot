export function normalizeHost(host = "") {
  return String(host)
    .trim()
    .replace(/^https?:\/\//i, "")
    .replace(/\/+$/, "");
}

export function parseConnectionFromUrl(url) {
  try {
    const parsedUrl = new URL(url);
    return {
      host: parsedUrl.hostname || "localhost",
      port: parsedUrl.port || (parsedUrl.protocol === "https:" ? "443" : "80"),
    };
  } catch {
    return { host: "localhost", port: "3001" };
  }
}

export function buildApiBaseUrl(connection = parseConnectionFromUrl(import.meta.env?.VITE_API_URL || "http://localhost:3000/api")) {
  const host = normalizeHost(connection.host);
  const port = String(connection.port || "").trim();
  const protocol =
    host === "localhost" || host.startsWith("127.") ? "http" : "http";

  return `${protocol}://${host}${port ? `:${port}` : ""}/api`;
}
