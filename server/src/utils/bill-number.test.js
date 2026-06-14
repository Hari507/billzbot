import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { periodPrefix, padNumber } from "./bill-number.js";

const sampleDate = new Date("2025-12-03T00:00:00Z");

describe("bill-number util", () => {
  it("should pad numbers to 6 digits", () => {
    assert.equal(padNumber(1), "000001");
    assert.equal(padNumber(12345), "012345");
    assert.equal(padNumber("42"), "000042");
  });

  it("should build daily prefixes", () => {
    assert.equal(periodPrefix("POS", "DAILY", sampleDate), "POS-20251203");
  });

  it("should build monthly prefixes", () => {
    assert.equal(periodPrefix("INV", "MONTHLY", sampleDate), "INV-202512");
  });

  it("should build yearly prefixes", () => {
    assert.equal(periodPrefix("BILL", "YEARLY", sampleDate), "BILL-2025");
  });

  it("should return prefix unchanged for never reset", () => {
    assert.equal(periodPrefix("ABC", "NEVER", sampleDate), "ABC");
  });
});
