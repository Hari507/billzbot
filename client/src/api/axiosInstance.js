import axios from "axios";
import { useAuthStore } from "../store/useAuthStore.js";
import { showErrorToast, showSuccessToast } from "../store/useToastStore.js";

export const apiConnectionStorageKey = "apiConnection";
const defaultApiUrl = (typeof import.meta !== "undefined" && import.meta.env?.VITE_API_URL) || "http://localhost:3000/api";

function normalizeHost(host = "") {
  return String(host)
    .trim()
    .replace(/^https?:\/\//i, "")
    .replace(/\/+$/, "");
}

function parseConnectionFromUrl(url) {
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

export function getStoredApiConnection() {
  if (typeof window === "undefined")
    return parseConnectionFromUrl(defaultApiUrl);

  try {
    const value = window.localStorage.getItem(apiConnectionStorageKey);
    const parsedValue = value ? JSON.parse(value) : null;

    if (parsedValue?.host && parsedValue?.port) {
      return {
        host: normalizeHost(parsedValue.host),
        port: String(parsedValue.port).trim(),
      };
    }
  } catch {
    // Ignore malformed local storage and fall back to the configured URL.
  }

  return parseConnectionFromUrl(defaultApiUrl);
}

export function setStoredApiConnection(connection) {
  if (typeof window === "undefined") return;

  window.localStorage.setItem(
    apiConnectionStorageKey,
    JSON.stringify({
      host: normalizeHost(connection.host),
      port: String(connection.port).trim(),
    }),
  );

  api.defaults.baseURL = buildApiBaseUrl(connection);
}

export function buildApiBaseUrl(connection = getStoredApiConnection()) {
  const host = normalizeHost(connection.host);
  const port = String(connection.port || "").trim();
  const protocol =
    host === "localhost" || host.startsWith("127.") ? "http" : "http";

  return `${protocol}://${host}${port ? `:${port}` : ""}/api`;
}

const api = axios.create({
  baseURL: buildApiBaseUrl(),
  withCredentials: true,
});

export async function testApiHealth(connection) {
  const response = await axios.get(`${buildApiBaseUrl(connection)}/health`, {
    timeout: 5000,
    validateStatus: () => true,
    withCredentials: true,
  });

  if (response.status !== 200) {
    throw new Error(`API health check failed with status ${response.status}.`);
  }

  return response;
}

const publicAuthPaths = ["/auth/login", "/auth/refresh", "/auth/logout"];
let refreshPromise = null;

const MUTATING_METHODS = new Set(["post", "put", "patch", "delete"]);

function isPublicAuthRequest(url = "") {
  return publicAuthPaths.some(
    (path) => url.endsWith(path) || url.includes(path),
  );
}

function setAuthorization(config, accessToken) {
  config.baseURL = buildApiBaseUrl();

  if (!accessToken) return config;

  config.headers = config.headers || {};
  config.headers.Authorization = `Bearer ${accessToken}`;
  return config;
}

function shouldClearSession(error) {
  return [400, 401, 403].includes(error.response?.status);
}

function pathSegments(url = "") {
  return String(url)
    .split(/[?#]/)[0]
    .replace(/^\/+/, "")
    .split("/")
    .filter(Boolean);
}

function prettifySegment(segment = "") {
  return String(segment)
    .split("-")
    .filter(Boolean)
    .map((part) => part[0]?.toUpperCase() + part.slice(1))
    .join(" ");
}

function isIdSegment(segment = "") {
  return /^\d+$/.test(segment) || /^[0-9a-f-]{24,}$/i.test(segment);
}

function includesPath(url = "", path = "") {
  const normalizedUrl = `/${pathSegments(url).join("/")}`;
  const normalizedPath = path.startsWith("/") ? path : `/${path}`;
  return normalizedUrl.includes(normalizedPath);
}

function resourceName(url = "") {
  const ignoredActionSegments = new Set([
    "cancel",
    "confirm",
    "consume",
    "held",
    "hold",
    "items",
    "release",
    "release-stock",
    "reserve-stock",
  ]);

  const segment = [...pathSegments(url)]
    .reverse()
    .find((part) => !isIdSegment(part) && !ignoredActionSegments.has(part));

  return prettifySegment(segment || "Record") || "Record";
}

function actionSuccessMessage(method, url = "") {
  if (includesPath(url, "auth/login")) return "Logged in successfully.";
  if (includesPath(url, "auth/logout")) return "Logged out successfully.";
  if (includesPath(url, "settings/database/import"))
    return "Database backup imported successfully.";
  if (includesPath(url, "settings/database/reset"))
    return "Database reset successfully.";
  if (includesPath(url, "pos-bills/hold")) return "Bill held successfully.";
  if (
    includesPath(url, "pos-bills/cancel") ||
    (includesPath(url, "pos-bills") && includesPath(url, "cancel"))
  ) {
    return "Bill cancelled successfully.";
  }
  if (includesPath(url, "pos-bills") && method === "post")
    return "Bill saved successfully.";
  if (includesPath(url, "reserve-stock")) return "Stock reserved successfully.";
  if (includesPath(url, "release-stock"))
    return "Reserved stock released successfully.";
  if (includesPath(url, "confirm"))
    return `${resourceName(url)} confirmed successfully.`;
  if (includesPath(url, "consume"))
    return `${resourceName(url)} consumed successfully.`;
  if (includesPath(url, "release"))
    return `${resourceName(url)} released successfully.`;
  if (includesPath(url, "cancel"))
    return `${resourceName(url)} cancelled successfully.`;
  if (includesPath(url, "items") && method === "post")
    return "Item added successfully.";

  return "";
}

function successMessage(response) {
  if (response.config?.suppressToast || response.config?.suppressSuccessToast) {
    return "";
  }

  const method = response.config?.method?.toLowerCase();
  if (!MUTATING_METHODS.has(method)) return "";

  const url = response.config?.url || "";
  const actionMessage = actionSuccessMessage(method, url);
  if (actionMessage) return actionMessage;

  if (response.data?.message) return response.data.message;

  const resource = resourceName(url);
  if (method === "post") return `${resource || "Record"} saved successfully.`;
  if (method === "put" || method === "patch")
    return `${resource || "Record"} updated successfully.`;
  if (method === "delete")
    return `${resource || "Record"} deleted successfully.`;

  return "Action completed successfully.";
}

function errorMessage(error) {
  if (error.config?.suppressToast || error.config?.suppressErrorToast) {
    return "";
  }

  return (
    error.response?.data?.message ||
    error.response?.data?.error ||
    error.message ||
    "Something went wrong. Please try again."
  );
}

async function refreshSession() {
  const { login, logout } = useAuthStore.getState();

  const response = await axios.post(
    `${buildApiBaseUrl()}/auth/refresh`,
    {},
    {
      headers: { "Content-Type": "application/json" },
      withCredentials: true,
    },
  );

  const nextAccessToken = response.data.accessToken || response.data.token;

  if (!nextAccessToken) {
    logout();
    throw new Error("Invalid refresh response");
  }

  login(nextAccessToken);
  return nextAccessToken;
}

api.interceptors.request.use(
  (config) => {
    const { accessToken } = useAuthStore.getState();
    return setAuthorization(config, accessToken);
  },
  (error) => Promise.reject(error),
);

api.interceptors.response.use(
  (response) => {
    const message = successMessage(response);
    if (message) showSuccessToast(message);
    return response;
  },
  async (error) => {
    const originalRequest = error.config;

    if (
      error.response?.status !== 401 ||
      !originalRequest ||
      originalRequest._retry ||
      isPublicAuthRequest(originalRequest.url)
    ) {
      const message = errorMessage(error);
      if (message) showErrorToast(message);
      return Promise.reject(error);
    }

    originalRequest._retry = true;

    try {
      refreshPromise = refreshPromise || refreshSession();
      const nextAccessToken = await refreshPromise;
      refreshPromise = null;

      setAuthorization(originalRequest, nextAccessToken);
      return api(originalRequest);
    } catch (refreshError) {
      refreshPromise = null;
      if (shouldClearSession(refreshError)) {
        useAuthStore.getState().logout();
      }
      const message = errorMessage(refreshError);
      if (message) showErrorToast(message);
      return Promise.reject(refreshError);
    }
  },
);

export async function revokeRefreshToken() {
  const { logout } = useAuthStore.getState();

  await axios
    .post(`${buildApiBaseUrl()}/auth/logout`, {}, { withCredentials: true })
    .catch(() => {});
  logout();
}

export default api;
