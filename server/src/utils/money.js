export function toNumber(value, fallback = 0) {
  const number = Number(value);
  return Number.isFinite(number) ? number : fallback;
}

export function roundMoney(value) {
  return Math.round(toNumber(value) * 100) / 100;
}

export function calculateLine({ quantity, unitPrice, discountType = "NONE", discountValue = 0, taxRate = 0 }) {
  const qty = toNumber(quantity);
  const price = toNumber(unitPrice);
  const rawDiscount = toNumber(discountValue);
  const subtotal = roundMoney(qty * price);
  const discount =
    discountType === "PERCENTAGE"
      ? roundMoney(subtotal * (rawDiscount / 100))
      : discountType === "FLAT"
        ? roundMoney(rawDiscount)
        : 0;
  const taxableAmount = Math.max(0, roundMoney(subtotal - discount));
  const taxAmount = roundMoney(taxableAmount * (toNumber(taxRate) / 100));

  return {
    calculatedDiscountAmount: discount,
    taxableAmount,
    taxAmount,
    lineTotal: roundMoney(taxableAmount + taxAmount),
  };
}
