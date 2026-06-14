import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { cn, generateSku, generateBarcode } from "./utils.js";

describe("utils helpers", () => {
  it("should merge class names correctly", () => {
    const result = cn("btn", "btn-primary", "px-4", "btn-primary");
    assert.ok(result.includes("btn"));
    assert.ok(result.includes("btn-primary"));
    assert.ok(result.includes("px-4"));
  });

  it("should generate a SKU with a 6-digit suffix", () => {
    const sku = generateSku("CAT", "BRD");
    assert.match(sku, /^CAT-BRD-\d{6}$/);
  });

  it("should generate a valid 13-digit barcode", () => {
    const barcode = generateBarcode();
    assert.match(barcode, /^\d{13}$/);

    const digits = barcode.slice(0, 12).split("").map(Number);
    const sum = digits.reduce(
      (acc, digit, index) => acc + digit * (index % 2 === 0 ? 1 : 3),
      0,
    );
    const expectedCheck = (10 - (sum % 10)) % 10;
    assert.equal(Number(barcode[12]), expectedCheck);
  });
});
