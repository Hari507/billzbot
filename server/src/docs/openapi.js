import { apiRoutes } from "../routes.js";

const METHOD_ORDER = ["get", "post", "put", "patch", "delete"];

const jsonContent = (schema) => ({
  "application/json": {
    schema,
  },
});

const errorResponse = (message) => ({
  description: message,
  content: jsonContent({ $ref: "#/components/schemas/Error" }),
});

const components = {
  securitySchemes: {
    bearerAuth: {
      type: "http",
      scheme: "bearer",
      bearerFormat: "JWT",
    },
  },
  schemas: {
    Error: {
      type: "object",
      properties: {
        message: {
          type: "string",
          example: "Something went wrong",
        },
      },
    },
    ValidationError: {
      type: "object",
      properties: {
        message: {
          type: "string",
          example: "Validation failed",
        },
        errors: {
          type: "array",
          items: {
            type: "object",
            properties: {
              field: { type: "string", example: "email" },
              message: { type: "string", example: "Invalid email" },
            },
          },
        },
      },
    },
    LoginRequest: {
      type: "object",
      required: ["email", "password"],
      properties: {
        email: {
          type: "string",
          format: "email",
          example: "admin@example.com",
        },
        password: {
          type: "string",
          format: "password",
          example: "ChangeMe123!",
        },
      },
    },
    RefreshTokenRequest: {
      type: "object",
      properties: {
        refreshToken: {
          type: "string",
          description: "Optional fallback. Production clients should use the httpOnly refreshToken cookie.",
          example: "Qx3UMsb8v9l4mG4_q8rC0uU3f4Y...",
        },
      },
    },
    User: {
      type: "object",
      properties: {
        id: { type: "integer", example: 1 },
        name: { type: "string", example: "Admin" },
        email: {
          type: "string",
          format: "email",
          example: "admin@example.com",
        },
        status: {
          type: "string",
          enum: ["active", "inactive"],
          example: "active",
        },
      },
    },
    LoginResponse: {
      type: "object",
      properties: {
        accessToken: {
          type: "string",
          example: "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
        },
        token: {
          type: "string",
          description: "Backward-compatible alias for accessToken.",
          example: "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
        },
        user: {
          $ref: "#/components/schemas/User",
        },
      },
    },
    GenericJson: {
      type: "object",
      additionalProperties: true,
    },
  },
  responses: {
    Unauthorized: errorResponse("Missing or invalid bearer token"),
    Forbidden: errorResponse("Authenticated user does not have permission"),
    NotFound: errorResponse("Resource not found"),
    ValidationError: {
      description: "Validation error",
      content: jsonContent({ $ref: "#/components/schemas/ValidationError" }),
    },
  },
};

const authOverrides = {
  "/api/auth/login": {
    post: {
      summary: "Log in with email and password",
      requestBody: requestBody("#/components/schemas/LoginRequest"),
      responses: {
        200: {
          description: "JWT and authenticated user profile",
          content: jsonContent({ $ref: "#/components/schemas/LoginResponse" }),
        },
        400: errorResponse("Missing credentials"),
        401: errorResponse("Invalid credentials"),
        422: { $ref: "#/components/responses/ValidationError" },
      },
    },
  },
  "/api/auth/refresh": {
    post: {
      summary: "Rotate refresh token and get a new access token",
      requestBody: requestBody("#/components/schemas/RefreshTokenRequest", false),
      responses: {
        200: {
          description: "New access token. Refresh token is rotated in an httpOnly cookie.",
          content: jsonContent({ $ref: "#/components/schemas/LoginResponse" }),
        },
        401: errorResponse("Invalid refresh token"),
        422: { $ref: "#/components/responses/ValidationError" },
      },
    },
  },
  "/api/auth/logout": {
    post: {
      summary: "Revoke refresh token",
      requestBody: requestBody("#/components/schemas/RefreshTokenRequest", false),
      responses: {
        204: {
          description: "Refresh token revoked",
        },
      },
    },
  },
  "/api/auth/me": {
    get: {
      summary: "Get current authenticated user",
      responses: {
        200: {
          description: "Authenticated user profile",
          content: jsonContent({ $ref: "#/components/schemas/User" }),
        },
        401: { $ref: "#/components/responses/Unauthorized" },
      },
    },
  },
};

function requestBody(schemaRef, required = true) {
  return {
    required,
    content: jsonContent({ $ref: schemaRef }),
  };
}

function isPublicPath(routeConfig, routePath) {
  return routeConfig.publicPaths?.includes("*") || routeConfig.publicPaths?.includes(routePath);
}

function joinPaths(basePath, routePath) {
  const fullPath = `${basePath}${routePath === "/" ? "" : routePath}`;

  return fullPath
    .replace(/\/+/g, "/")
    .replace(/\/$/, "")
    .replace(/:([A-Za-z0-9_]+)/g, "{$1}");
}

function getPathParameters(path) {
  const matches = path.matchAll(/{([^}]+)}/g);

  return Array.from(matches, ([, name]) => ({
    name,
    in: "path",
    required: true,
    schema: {
      type: name.toLowerCase().endsWith("id") ? "integer" : "string",
    },
  }));
}

function toTitleCase(value) {
  return value
    .replace(/^\/+/, "")
    .replace(/[{}]/g, "")
    .replace(/[-_/]+/g, " ")
    .replace(/\bid\b/gi, "ID")
    .replace(/\b\w/g, (letter) => letter.toUpperCase())
    .trim();
}

function operationSummary(method, tag, path) {
  const routeTail = path
    .replace(/^\/api\/?/, "")
    .replace(new RegExp(`^${tag.toLowerCase().replace(/\s+/g, "-")}\\b/?`), "")
    .replace(/^\//, "");
  const action = {
    get: routeTail ? "Get" : "List",
    post: "Create or run",
    put: "Update",
    patch: "Update",
    delete: "Delete",
  }[method];
  const target = routeTail ? `${tag} ${toTitleCase(routeTail)}` : tag;

  return `${action} ${target}`.trim();
}

function operationId(method, path) {
  return `${method}_${path}`
    .replace(/^get_/, "get_")
    .replace(/[^A-Za-z0-9]+/g, "_")
    .replace(/^_+|_+$/g, "");
}

function defaultResponses(method) {
  if (method === "delete") {
    return {
      204: { description: "Deleted successfully" },
      401: { $ref: "#/components/responses/Unauthorized" },
      403: { $ref: "#/components/responses/Forbidden" },
      404: { $ref: "#/components/responses/NotFound" },
    };
  }

  return {
    200: {
      description: "Successful response",
      content: jsonContent({ $ref: "#/components/schemas/GenericJson" }),
    },
    401: { $ref: "#/components/responses/Unauthorized" },
    403: { $ref: "#/components/responses/Forbidden" },
    404: { $ref: "#/components/responses/NotFound" },
    422: { $ref: "#/components/responses/ValidationError" },
  };
}

function buildOperation({ method, path, routeConfig, routePath }) {
  const parameters = getPathParameters(path);
  const operation = {
    tags: [routeConfig.tag],
    summary: operationSummary(method, routeConfig.tag, path),
    operationId: operationId(method, path),
    responses: defaultResponses(method),
  };

  if (parameters.length > 0) {
    operation.parameters = parameters;
  }

  if (!isPublicPath(routeConfig, routePath)) {
    operation.security = [{ bearerAuth: [] }];
  }

  if (["post", "put", "patch"].includes(method)) {
    operation.requestBody = {
      required: false,
      content: jsonContent({ $ref: "#/components/schemas/GenericJson" }),
    };
  }

  return {
    ...operation,
    ...(authOverrides[path]?.[method] || {}),
  };
}

function collectRouterPaths() {
  return apiRoutes.reduce((paths, routeConfig) => {
    for (const layer of routeConfig.router.stack || []) {
      if (!layer.route) {
        continue;
      }

      const routePath = layer.route.path;
      const openApiPath = joinPaths(routeConfig.basePath, routePath);

      paths[openApiPath] ??= {};

      for (const method of METHOD_ORDER) {
        if (!layer.route.methods[method]) {
          continue;
        }

        paths[openApiPath][method] = buildOperation({
          method,
          path: openApiPath,
          routeConfig,
          routePath,
        });
      }
    }

    return paths;
  }, {});
}

export function buildOpenApiSpec({ serverUrl = "http://localhost:3001" } = {}) {
  return {
    openapi: "3.0.3",
    info: {
      title: "Billzbot API",
      version: "1.0.0",
      description: "REST API for Billzbot authentication, setup, catalog, inventory, purchasing, sales, POS, reporting, and settings.",
    },
    servers: [
      {
        url: serverUrl,
        description: "Current server",
      },
    ],
    tags: [
      {
        name: "Health",
        description: "API health checks",
      },
      ...apiRoutes.map(({ tag, description }) => ({
        name: tag,
        description,
      })),
    ],
    components,
    paths: {
      "/api/health": {
        get: {
          tags: ["Health"],
          summary: "Check API health",
          operationId: "get_api_health",
          responses: {
            200: {
              description: "API is healthy",
              content: jsonContent({
                type: "object",
                properties: {
                  status: {
                    type: "string",
                    example: "ok",
                  },
                },
              }),
            },
          },
        },
      },
      ...collectRouterPaths(),
    },
  };
}

export const openApiSpec = buildOpenApiSpec();
