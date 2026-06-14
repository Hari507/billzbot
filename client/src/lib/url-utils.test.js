import { deepStrictEqual, strictEqual } from "node:assert";
import { describe, it } from "node:test";
import { normalizeHost, parseConnectionFromUrl, buildApiBaseUrl } from "./url-utils.js";

describe("url-utils", () => {
  it("should normalize host by removing protocol and trailing slashes", () => {
    strictEqual(normalizeHost("https://localhost/"), "localhost");
    strictEqual(normalizeHost("http://example.com///"), "example.com");
    strictEqual(normalizeHost("  127.0.0.1:3000  "), "127.0.0.1:3000");
  });

  it("should parse connection from a valid URL", () => {
    deepStrictEqual(parseConnectionFromUrl("https://api.example.com:8080/api"), {
      host: "api.example.com",
      port: "8080",
    });

    deepStrictEqual(parseConnectionFromUrl("http://127.0.0.1/api"), {
      host: "127.0.0.1",
      port: "80",
    });
  });

  it("should return default connection for invalid URLs", () => {
    deepStrictEqual(parseConnectionFromUrl("not-a-url"), {
      host: "localhost",
      port: "3001",
    });
  });

  it("should build API base URL from a connection object", () => {
    strictEqual(
      buildApiBaseUrl({ host: "localhost", port: "3000" }),
      "http://localhost:3000/api",
    );

    strictEqual(
      buildApiBaseUrl({ host: "example.com", port: "" }),
      "http://example.com/api",
    );
  });
});
