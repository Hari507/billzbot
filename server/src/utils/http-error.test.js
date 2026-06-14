import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { HttpError } from "./http-error.js";

describe("HttpError", () => {
  it("should preserve status, message, details, and expose flag", () => {
    const error = new HttpError(404, "Not found", { reason: "Missing" });

    assert.equal(error.statusCode, 404);
    assert.equal(error.message, "Not found");
    assert.deepEqual(error.details, { reason: "Missing" });
    assert.equal(error.expose, true);
  });

  it("should not expose server errors by default", () => {
    const error = new HttpError(500, "Server failure", null);
    assert.equal(error.expose, false);
  });
});
