import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { mergeSettings } from "./settings.defaults.js";
import { normalizeSettings } from "./settings.service.js";

const completePayload = {
  businessDetails: {
    shopName: "Demo Shop",
    branchName: "HQ",
    address: "123 Main St",
    phoneNumber: "+912345678901",
    taxNumber: "GST1234",
    logo: "",
  },
  billFormat: {
    receiptSize: "80MM",
    defaultPaper: "THERMAL",
    showLogo: true,
    showCashierName: true,
    showCustomerName: true,
    showCustomerPhone: true,
    showSku: true,
    showBarcode: true,
    showHsnCode: true,
    showTaxBreakup: true,
    showDiscount: true,
  },
  billNumber: {
    prefix: "POS",
    startingNumber: 5,
    resetNumbering: "YEARLY",
  },
  invoiceFormat: {
    showLogo: true,
    showCustomerName: true,
    showCustomerPhone: true,
    showSku: true,
    showHsnCode: true,
    showTaxBreakup: true,
    showDiscount: true,
    showPaymentMethod: true,
    showPaidAmount: true,
    showBalanceAmount: true,
  },
  invoiceNumber: {
    prefix: "INV",
    startingNumber: 10,
    resetNumbering: "MONTHLY",
  },
  payment: {
    showPaymentMethod: true,
    showPaidAmount: true,
    showBalanceAmount: true,
    allowSplitPayment: true,
  },
  footer: {
    thankYouMessage: "Thank you",
    returnPolicy: "No returns",
    termsText: "T&C apply",
    qrCode: "",
  },
  printing: {
    billPrinterName: "POSPrinter",
    barcodePrinterName: "BarcodePrinter",
    barcodeLanguage: "TSPL",
    labelWidthMm: 100,
    labelHeightMm: 25,
    stickerWidthMm: 50,
    stickersPerRow: 2,
    dpi: 203,
    autoPrintInTauri: true,
  },
};

describe("settings normalization", () => {
  it("should normalize a complete settings payload without error", () => {
    const normalized = normalizeSettings(completePayload);
    assert.equal(normalized.billNumber.prefix, "POS");
    assert.equal(normalized.invoiceNumber.prefix, "INV");
    assert.equal(normalized.printing.billPrinterName, "POSPrinter");
    assert.equal(normalized.printing.dpi, 203);
  });

  it("should fill missing settings with defaults", () => {
    const partial = normalizeSettings({});
    const defaults = mergeSettings({});
    assert.deepEqual(partial, defaults);
  });

  it("should throw when bill prefix is missing after cleanup", () => {
    assert.throws(
      () => normalizeSettings({ billNumber: { prefix: "!!!" } }),
      /Bill prefix is required/,
    );
  });

  it("should throw when invoice starting number is invalid", () => {
    assert.throws(
      () =>
        normalizeSettings({
          invoiceNumber: { prefix: "INV", startingNumber: 0 },
        }),
      /Invoice starting number must be at least 1/,
    );
  });
});
