import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { toNumber, roundMoney, calculateLine } from "./money.js";

describe("money util", () => {
  it("should convert invalid values to a fallback", () => {
    assert.equal(toNumber("abc", 7), 7);
    assert.equal(toNumber(undefined, 5), 5);
  });

  it("should round values to two decimals", () => {
    assert.equal(roundMoney(12.3456), 12.35);
    assert.equal(roundMoney("10.999"), 11.0);
  });

  it("should calculate a percentage discount line", () => {
    const result = calculateLine({ quantity: 2, unitPrice: 50, discountType: "PERCENTAGE", discountValue: 10, taxRate: 18 });
    assert.equal(result.calculatedDiscountAmount, 10);
    assert.equal(result.taxableAmount, 90);
    assert.equal(result.taxAmount, 16.2);
    assert.equal(result.lineTotal, 106.2);
  });

  it("should calculate a flat discount line", () => {
    const result = calculateLine({ quantity: 3, unitPrice: 20, discountType: "FLAT", discountValue: 5, taxRate: 10 });
    assert.equal(result.calculatedDiscountAmount, 5);
    assert.equal(result.taxableAmount, 55);
    assert.equal(result.taxAmount, 5.5);
    assert.equal(result.lineTotal, 60.5);
  });
});
