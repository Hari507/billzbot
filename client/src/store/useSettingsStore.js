import { create } from "zustand";
import api from "../api/axiosInstance.js";

const defaultSettings = {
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

function mergeSettings(settings = {}) {
  return {
    businessDetails: {
      ...defaultSettings.businessDetails,
      ...(settings.businessDetails || {}),
    },
    billFormat: {
      ...defaultSettings.billFormat,
      ...(settings.billFormat || {}),
    },
    billNumber: {
      ...defaultSettings.billNumber,
      ...(settings.billNumber || {}),
    },
    invoiceFormat: {
      ...defaultSettings.invoiceFormat,
      ...(settings.invoiceFormat || {}),
    },
    invoiceNumber: {
      ...defaultSettings.invoiceNumber,
      ...(settings.invoiceNumber || {}),
    },
    payment: {
      ...defaultSettings.payment,
      ...(settings.payment || {}),
    },
    footer: {
      ...defaultSettings.footer,
      ...(settings.footer || {}),
    },
    printing: {
      ...defaultSettings.printing,
      ...(settings.printing || {}),
    },
  };
}

export { mergeSettings };

export const useSettingsStore = create((set, get) => ({
  data: mergeSettings(),
  errors: {},
  error: null,
  loading: false,
  saving: false,
  databaseBusy: false,
  databaseError: null,

  fetchSettings: async () => {
    try {
      set({ loading: true, error: null });
      const response = await api.get("settings");
      set({ data: mergeSettings(response.data), loading: false, errors: {}, error: null });
    } catch (error) {
      set({
        error: error.response?.data?.message || "Failed to load settings",
        loading: false,
      });
    }
  },

  setField: (section, name, value) =>
    set((state) => ({
      data: {
        ...state.data,
        [section]: {
          ...state.data[section],
          [name]:
            ["billNumber", "invoiceNumber"].includes(section) && name === "prefix"
              ? value.replace(/[^a-zA-Z0-9]/g, "").toUpperCase()
              : value,
        },
      },
      errors: { ...state.errors, [`${section}.${name}`]: "" },
      error: null,
    })),

  validate: () => {
    const { data } = get();
    const errors = {};
    const phone = data.businessDetails.phoneNumber.trim();
    const prefix = data.billNumber.prefix.trim();
    const startingNumber = Number(data.billNumber.startingNumber);
    const invoicePrefix = data.invoiceNumber.prefix.trim();
    const invoiceStartingNumber = Number(data.invoiceNumber.startingNumber);

    if (phone && !/^[+]?[0-9\s()-]{7,20}$/.test(phone)) {
      errors["businessDetails.phoneNumber"] = "Enter a valid phone number";
    }

    if (!prefix) {
      errors["billNumber.prefix"] = "Prefix is required";
    }

    if (!Number.isInteger(startingNumber) || startingNumber < 1) {
      errors["billNumber.startingNumber"] = "Starting number must be at least 1";
    }

    if (!invoicePrefix) {
      errors["invoiceNumber.prefix"] = "Prefix is required";
    }

    if (!Number.isInteger(invoiceStartingNumber) || invoiceStartingNumber < 1) {
      errors["invoiceNumber.startingNumber"] = "Starting number must be at least 1";
    }

    const labelWidth = Number(data.printing.labelWidthMm);
    const labelHeight = Number(data.printing.labelHeightMm);
    const stickerWidth = Number(data.printing.stickerWidthMm);
    const stickersPerRow = Number(data.printing.stickersPerRow);
    const dpi = Number(data.printing.dpi);

    if (!Number.isInteger(labelWidth) || labelWidth < 10 || labelWidth > 300) {
      errors["printing.labelWidthMm"] = "Label width must be 10-300 mm";
    }

    if (!Number.isInteger(labelHeight) || labelHeight < 10 || labelHeight > 300) {
      errors["printing.labelHeightMm"] = "Label height must be 10-300 mm";
    }

    if (!Number.isInteger(stickerWidth) || stickerWidth < 10 || stickerWidth > 300) {
      errors["printing.stickerWidthMm"] = "Sticker width must be 10-300 mm";
    }

    if (!Number.isInteger(stickersPerRow) || stickersPerRow < 1 || stickersPerRow > 6) {
      errors["printing.stickersPerRow"] = "Stickers per row must be 1-6";
    }

    if (!Number.isInteger(dpi) || dpi < 100 || dpi > 600) {
      errors["printing.dpi"] = "DPI must be 100-600";
    }

    set({ errors });
    return Object.keys(errors).length === 0;
  },

  saveSettings: async () => {
    try {
      const { data, validate } = get();
      if (!validate()) return false;

      set({ saving: true, error: null });
      const response = await api.put("settings", data);
      set({ data: mergeSettings(response.data), errors: {}, error: null, saving: false });
      return true;
    } catch (error) {
      set({
        error: error.response?.data?.message || "Failed to save settings",
        saving: false,
      });
      return false;
    }
  },

  backupDatabase: async () => {
    try {
      set({ databaseBusy: true, databaseError: null });
      const response = await api.get("settings/database/backup", {
        responseType: "blob",
      });
      const disposition = response.headers["content-disposition"] || "";
      const filenameMatch = disposition.match(/filename="?([^"]+)"?/);
      const filename = filenameMatch?.[1] || "billzbot-backup.json";
      const url = window.URL.createObjectURL(response.data);
      const link = document.createElement("a");
      link.href = url;
      link.download = filename;
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);
      set({ databaseBusy: false });
      return true;
    } catch (error) {
      set({
        databaseBusy: false,
        databaseError: error.response?.data?.message || "Failed to download backup",
      });
      return false;
    }
  },

  importDatabase: async ({ backup, confirmation }) => {
    try {
      set({ databaseBusy: true, databaseError: null });
      const response = await api.post("settings/database/import", {
        backup,
        confirmation,
      });
      set({ databaseBusy: false });
      return response.data;
    } catch (error) {
      set({
        databaseBusy: false,
        databaseError: error.response?.data?.message || "Failed to import backup",
      });
      return null;
    }
  },

  resetDatabase: async (confirmation) => {
    try {
      set({ databaseBusy: true, databaseError: null });
      await api.post("settings/database/reset", { confirmation });
      set({ databaseBusy: false });
      await get().fetchSettings();
      return true;
    } catch (error) {
      set({
        databaseBusy: false,
        databaseError: error.response?.data?.message || "Failed to reset database",
      });
      return false;
    }
  },
}));
