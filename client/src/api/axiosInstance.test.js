import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { buildApiBaseUrl as buildUrl } from "../lib/url-utils.js";
import { buildApiBaseUrl, getStoredApiConnection } from "./axiosInstance.js";

describe("url-utils buildApiBaseUrl", () => {
  it("should build URL with localhost without port", () => {
    const url = buildUrl({ host: "localhost", port: "" });
    assert.equal(url, "http://localhost/api");
  });

  it("should build URL with custom host and port", () => {
    const url = buildUrl({ host: "example.com", port: "8080" });
    assert.equal(url, "http://example.com:8080/api");
  });

  it("should handle 127.0.0.1 as http host", () => {
    const url = buildUrl({ host: "127.0.0.1", port: 3001 });
    assert.equal(url, "http://127.0.0.1:3001/api");
  });
});

describe("axiosInstance helpers", () => {
  it("should build API base URL from host and port", () => {
    const url = buildApiBaseUrl({ host: "example.com", port: "8080" });
    assert.equal(url, "http://example.com:8080/api");
  });

  it("should fall back to the default API URL when window is undefined", () => {
    const connection = getStoredApiConnection();
    assert.deepEqual(connection, { host: "localhost", port: "3000" });
  });
});
