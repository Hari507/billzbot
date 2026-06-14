export const defaultSettings = {
  businessDetails: {
    shopName: "",
    branchName: "",
    address: "",
    phoneNumber: "",
    taxNumber: "",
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
    showBarcode: false,
    showHsnCode: false,
    showTaxBreakup: true,
    showDiscount: true,
  },
  billNumber: {
    prefix: "POS",
    startingNumber: 1,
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
    startingNumber: 1,
    resetNumbering: "YEARLY",
  },
  payment: {
    showPaymentMethod: true,
    showPaidAmount: true,
    showBalanceAmount: true,
    allowSplitPayment: false,
  },
  footer: {
    thankYouMessage: "Thank you for shopping with us.",
    returnPolicy: "",
    termsText: "",
    qrCode: "",
  },
  printing: {
    billPrinterName: "",
    barcodePrinterName: "",
    barcodeLanguage: "TSPL",
    labelWidthMm: 100,
    labelHeightMm: 25,
    stickerWidthMm: 50,
    stickersPerRow: 2,
    dpi: 203,
    autoPrintInTauri: true,
  },
};

export function mergeSettings(value = {}) {
  return {
    businessDetails: {
      ...defaultSettings.businessDetails,
      ...(value.businessDetails || {}),
    },
    billFormat: {
      ...defaultSettings.billFormat,
      ...(value.billFormat || {}),
    },
    billNumber: {
      ...defaultSettings.billNumber,
      ...(value.billNumber || {}),
    },
    invoiceFormat: {
      ...defaultSettings.invoiceFormat,
      ...(value.invoiceFormat || {}),
    },
    invoiceNumber: {
      ...defaultSettings.invoiceNumber,
      ...(value.invoiceNumber || {}),
    },
    payment: {
      ...defaultSettings.payment,
      ...(value.payment || {}),
    },
    footer: {
      ...defaultSettings.footer,
      ...(value.footer || {}),
    },
    printing: {
      ...defaultSettings.printing,
      ...(value.printing || {}),
    },
  };
}
