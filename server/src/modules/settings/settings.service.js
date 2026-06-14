import { Setting } from "../../db/models/index.js";
import { HttpError } from "../../utils/http-error.js";
import { mergeSettings } from "./settings.defaults.js";

const SETTINGS_KEY = "app";
const RECEIPT_SIZES = new Set(["58MM", "80MM", "A4"]);
const PAPER_TYPES = new Set(["THERMAL", "NORMAL"]);
const RESET_OPTIONS = new Set(["NEVER", "DAILY", "MONTHLY", "YEARLY"]);
const BARCODE_LANGUAGES = new Set(["TSPL"]);

function cleanString(value, maxLength = 5000) {
  if (value === undefined || value === null) return "";
  return String(value).trim().slice(0, maxLength);
}

function cleanBoolean(value) {
  return value === true || value === "true";
}

function cleanNumber(value, fallback, { min = 1, max = 1000 } = {}) {
  const number = Number(value);
  if (!Number.isFinite(number)) return fallback;
  return Math.min(Math.max(number, min), max);
}

export function normalizeSettings(payload = {}) {
  const settings = mergeSettings(payload);
  const prefix = cleanString(settings.billNumber.prefix, 12)
    .replace(/[^a-zA-Z0-9]/g, "")
    .toUpperCase();
  const startingNumber = Number(settings.billNumber.startingNumber);
  const invoicePrefix = cleanString(settings.invoiceNumber.prefix, 12)
    .replace(/[^a-zA-Z0-9]/g, "")
    .toUpperCase();
  const invoiceStartingNumber = Number(settings.invoiceNumber.startingNumber);

  if (!RECEIPT_SIZES.has(settings.billFormat.receiptSize)) {
    throw new HttpError(400, "Invalid receipt size");
  }

  if (!PAPER_TYPES.has(settings.billFormat.defaultPaper)) {
    throw new HttpError(400, "Invalid default paper");
  }

  if (!RESET_OPTIONS.has(settings.billNumber.resetNumbering)) {
    throw new HttpError(400, "Invalid bill numbering reset option");
  }

  if (!RESET_OPTIONS.has(settings.invoiceNumber.resetNumbering)) {
    throw new HttpError(400, "Invalid invoice numbering reset option");
  }

  if (!BARCODE_LANGUAGES.has(settings.printing.barcodeLanguage)) {
    throw new HttpError(400, "Invalid barcode printer language");
  }

  if (!prefix) {
    throw new HttpError(400, "Bill prefix is required");
  }

  if (!Number.isInteger(startingNumber) || startingNumber < 1) {
    throw new HttpError(400, "Bill starting number must be at least 1");
  }

  if (!invoicePrefix) {
    throw new HttpError(400, "Invoice prefix is required");
  }

  if (!Number.isInteger(invoiceStartingNumber) || invoiceStartingNumber < 1) {
    throw new HttpError(400, "Invoice starting number must be at least 1");
  }

  return {
    businessDetails: {
      shopName: cleanString(settings.businessDetails.shopName, 160),
      branchName: cleanString(settings.businessDetails.branchName, 120),
      address: cleanString(settings.businessDetails.address),
      phoneNumber: cleanString(settings.businessDetails.phoneNumber, 30),
      taxNumber: cleanString(settings.businessDetails.taxNumber, 50),
      logo: cleanString(settings.businessDetails.logo, 2_000_000),
    },
    billFormat: {
      receiptSize: settings.billFormat.receiptSize,
      defaultPaper: settings.billFormat.defaultPaper,
      showLogo: cleanBoolean(settings.billFormat.showLogo),
      showCashierName: cleanBoolean(settings.billFormat.showCashierName),
      showCustomerName: cleanBoolean(settings.billFormat.showCustomerName),
      showCustomerPhone: cleanBoolean(settings.billFormat.showCustomerPhone),
      showSku: cleanBoolean(settings.billFormat.showSku),
      showBarcode: cleanBoolean(settings.billFormat.showBarcode),
      showHsnCode: cleanBoolean(settings.billFormat.showHsnCode),
      showTaxBreakup: cleanBoolean(settings.billFormat.showTaxBreakup),
      showDiscount: cleanBoolean(settings.billFormat.showDiscount),
    },
    billNumber: {
      prefix,
      startingNumber,
      resetNumbering: settings.billNumber.resetNumbering,
    },
    invoiceFormat: {
      showLogo: cleanBoolean(settings.invoiceFormat.showLogo),
      showCustomerName: cleanBoolean(settings.invoiceFormat.showCustomerName),
      showCustomerPhone: cleanBoolean(settings.invoiceFormat.showCustomerPhone),
      showSku: cleanBoolean(settings.invoiceFormat.showSku),
      showHsnCode: cleanBoolean(settings.invoiceFormat.showHsnCode),
      showTaxBreakup: cleanBoolean(settings.invoiceFormat.showTaxBreakup),
      showDiscount: cleanBoolean(settings.invoiceFormat.showDiscount),
      showPaymentMethod: cleanBoolean(settings.invoiceFormat.showPaymentMethod),
      showPaidAmount: cleanBoolean(settings.invoiceFormat.showPaidAmount),
      showBalanceAmount: cleanBoolean(settings.invoiceFormat.showBalanceAmount),
    },
    invoiceNumber: {
      prefix: invoicePrefix,
      startingNumber: invoiceStartingNumber,
      resetNumbering: settings.invoiceNumber.resetNumbering,
    },
    payment: {
      showPaymentMethod: cleanBoolean(settings.payment.showPaymentMethod),
      showPaidAmount: cleanBoolean(settings.payment.showPaidAmount),
      showBalanceAmount: cleanBoolean(settings.payment.showBalanceAmount),
      allowSplitPayment: cleanBoolean(settings.payment.allowSplitPayment),
    },
    footer: {
      thankYouMessage: cleanString(settings.footer.thankYouMessage, 500),
      returnPolicy: cleanString(settings.footer.returnPolicy, 1000),
      termsText: cleanString(settings.footer.termsText, 1000),
      qrCode: cleanString(settings.footer.qrCode, 2_000_000),
    },
    printing: {
      billPrinterName: cleanString(settings.printing.billPrinterName, 240),
      barcodePrinterName: cleanString(settings.printing.barcodePrinterName, 240),
      barcodeLanguage: settings.printing.barcodeLanguage,
      labelWidthMm: cleanNumber(settings.printing.labelWidthMm, 100, {
        min: 10,
        max: 300,
      }),
      labelHeightMm: cleanNumber(settings.printing.labelHeightMm, 25, {
        min: 10,
        max: 300,
      }),
      stickerWidthMm: cleanNumber(settings.printing.stickerWidthMm, 50, {
        min: 10,
        max: 300,
      }),
      stickersPerRow: cleanNumber(settings.printing.stickersPerRow, 2, {
        min: 1,
        max: 6,
      }),
      dpi: cleanNumber(settings.printing.dpi, 203, {
        min: 100,
        max: 600,
      }),
      autoPrintInTauri: cleanBoolean(settings.printing.autoPrintInTauri),
    },
  };
}

function toResponse(row) {
  return mergeSettings({
    businessDetails: row.businessDetails,
    billFormat: row.billFormat,
    billNumber: row.billNumber,
    invoiceFormat: row.invoiceFormat,
    invoiceNumber: row.invoiceNumber,
    payment: row.payment,
    footer: row.footer,
    printing: row.printing,
  });
}

export async function getSettings() {
  const row = await Setting.findOne({ where: { key: SETTINGS_KEY } });
  if (row) {
    const normalizedRow = mergeSettings({
      businessDetails: row.businessDetails,
      billFormat: row.billFormat,
      billNumber: row.billNumber,
      invoiceFormat: row.invoiceFormat,
      invoiceNumber: row.invoiceNumber,
      payment: row.payment,
      footer: row.footer,
      printing: row.printing,
    });

    if (
      row.businessDetails == null ||
      row.billFormat == null ||
      row.billNumber == null ||
      row.invoiceFormat == null ||
      row.invoiceNumber == null ||
      row.payment == null ||
      row.footer == null ||
      row.printing == null
    ) {
      await row.update(normalizedRow);
      await row.reload();
    }

    return toResponse(row);
  }

  const defaults = normalizeSettings();
  const created = await Setting.create({ key: SETTINGS_KEY, ...defaults });
  return toResponse(created);
}

export async function updateSettings(payload) {
  const nextSettings = normalizeSettings(payload);
  const [row] = await Setting.findOrCreate({
    where: { key: SETTINGS_KEY },
    defaults: { key: SETTINGS_KEY, ...nextSettings },
  });

  await row.update(nextSettings);
  await row.reload();
  return toResponse(row);
}
