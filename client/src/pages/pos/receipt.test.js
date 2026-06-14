import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { renderReceiptHtml, sampleReceiptBill } from "./receipt.js";

const defaultSettings = {
  businessDetails: {
    shopName: "Test Shop",
    branchName: "Main",
    address: "123 Street",
    phoneNumber: "+911234567890",
    taxNumber: "TAX123",
    logo: "",
  },
  billFormat: {
    receiptSize: "80MM",
    defaultPaper: "THERMAL",
    showLogo: false,
    showCashierName: true,
    showCustomerName: true,
    showCustomerPhone: true,
    showSku: true,
    showBarcode: true,
    showHsnCode: false,
    showTaxBreakup: true,
    showDiscount: true,
  },
  billNumber: {},
  invoiceFormat: {},
  invoiceNumber: {},
  payment: {
    showPaymentMethod: true,
    showPaidAmount: true,
    showBalanceAmount: true,
    allowSplitPayment: false,
  },
  footer: {
    thankYouMessage: "Thanks",
    returnPolicy: "",
    termsText: "",
    qrCode: "",
  },
};

describe("receipt template", () => {
  it("should include the bill number and customer name", () => {
    const html = renderReceiptHtml(sampleReceiptBill, defaultSettings, {
      includeStyle: false,
      documentLabel: "Bill",
    });

    assert.ok(html.includes(sampleReceiptBill.invoiceNumber));
    assert.ok(html.includes("Walk-in Customer"));
    assert.ok(html.includes("Rate"));
  });

  it("should include tax and discount lines when enabled", () => {
    const html = renderReceiptHtml(sampleReceiptBill, defaultSettings, {
      includeStyle: false,
    });

    assert.ok(html.includes("Tax 18%"));
    assert.ok(html.includes("Discount: 10.00"));
  });

  it("should render A4 layout and hide barcode/sku when disabled", () => {
    const settings = {
      ...defaultSettings,
      billFormat: {
        ...defaultSettings.billFormat,
        receiptSize: "A4",
        showBarcode: false,
        showSku: false,
        showHsnCode: false,
      },
    };

    const html = renderReceiptHtml(sampleReceiptBill, settings, {
      includeStyle: true,
    });

    assert.ok(html.includes("width: 190mm"));
    assert.ok(!html.includes("SKU:"));
    assert.ok(!html.includes("Barcode:"));
  });
});
