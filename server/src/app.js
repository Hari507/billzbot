import express from "express";
import cors from "cors";
import cookieParser from "cookie-parser";
import helmet from "helmet";
import rateLimit from "express-rate-limit";
import swaggerUiDist from "swagger-ui-dist";
import { errorHandler, notFoundHandler } from "./middleware/error-handler.js";
import { sanitizeListQuery } from "./middleware/validate.js";
import { buildOpenApiSpec } from "./docs/openapi.js";
import { apiRoutes } from "./routes.js";
import { auditRequests } from "./utils/audit.js";

const corsOrigins = (process.env.CORS_ORIGINS || "*")
  .split(",")
  .map((origin) => origin.trim())
  .filter(Boolean);
const allowAllCorsOrigins = corsOrigins.includes("*");
const swaggerUiAssetPath = swaggerUiDist.getAbsoluteFSPath();

export const app = express();

app.use(helmet());
app.use(
  cors({
    origin(origin, callback) {
      if (allowAllCorsOrigins || !origin || corsOrigins.includes(origin)) {
        callback(null, true);
        return;
      }

      callback(new Error("CORS origin not allowed"));
    },
    credentials: true,
  }),
);
app.use(
  rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: process.env.NODE_ENV === "development" ? 5000 : 300,
    standardHeaders: true,
    legacyHeaders: false,
    message: { message: "Too many requests, please try again later." },
  }),
);
app.use("/api/settings/database/import", express.json({ limit: "25mb" }));
app.use(express.json({ limit: "1mb" }));
app.use(cookieParser());
app.use(sanitizeListQuery);
app.use(auditRequests);

app.get("/api/health", (req, res) => {
  res.json({ status: "ok" });
});

app.get("/api/docs.json", (req, res) => {
  res.json(
    buildOpenApiSpec({
      serverUrl: `${req.protocol}://${req.get("host")}`,
    }),
  );
});

app.use(
  "/api/docs",
  express.static(swaggerUiAssetPath, {
    index: false,
    redirect: false,
    setHeaders(res, path) {
      if (path.endsWith(".css")) {
        res.type("text/css");
      }
      if (path.endsWith(".js")) {
        res.type("text/javascript");
      }
    },
  }),
);

app.get("/api/docs/billzbot-swagger-init.js", (req, res) => {
  res.type("text/javascript").send(`window.onload = function () {
  window.ui = SwaggerUIBundle({
    url: "/api/docs.json",
    dom_id: "#swagger-ui",
    deepLinking: true,
    presets: [
      SwaggerUIBundle.presets.apis,
      SwaggerUIStandalonePreset
    ],
    plugins: [
      SwaggerUIBundle.plugins.DownloadUrl
    ],
    layout: "StandaloneLayout"
  });
};
`);
});

app.get(["/api/docs", "/api/docs/"], (req, res) => {
  res.type("html").send(`<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8" />
    <title>Billzbot API Docs</title>
    <link rel="stylesheet" href="/api/docs/swagger-ui.css" />
    <link rel="icon" type="image/png" href="/api/docs/favicon-32x32.png" sizes="32x32" />
  </head>
  <body>
    <div id="swagger-ui"></div>
    <script src="/api/docs/swagger-ui-bundle.js"></script>
    <script src="/api/docs/swagger-ui-standalone-preset.js"></script>
    <script src="/api/docs/billzbot-swagger-init.js"></script>
  </body>
</html>`);
});

for (const { basePath, router } of apiRoutes) {
  app.use(basePath, router);
}

app.use(notFoundHandler);
app.use(errorHandler);
