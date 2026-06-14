import { create } from "zustand";
import api from "../api/axiosInstance.js";

const PAYMENT_METHODS = [
  "CASH",
  "UPI",
  "CREDIT_CARD",
  "DEBIT_CARD",
  "NET_BANKING",
  "STORE_CREDIT",
  "CHEQUE",
];

function emptyBill() {
  return {
    heldBillId: null,
    invoiceNumber: "",
    customerId: "",
    warehouseId: "",
    paymentStatus: "PAID",
    paymentMethod: "CASH",
    transactionReference: "",
    items: [],
  };
}

function isBlank(value) {
  return value === undefined || value === null || String(value).trim() === "";
}

function isPositiveInteger(value) {
  return Number.isInteger(Number(value)) && Number(value) > 0;
}

function isPositiveNumber(value) {
  return Number.isFinite(Number(value)) && Number(value) > 0;
}

function normalizeBill(formData) {
  const isPaid = formData.paymentStatus === "PAID";

  return {
    heldBillId: formData.heldBillId,
    customerId: isBlank(formData.customerId) ? null : Number(formData.customerId),
    warehouseId: Number(formData.warehouseId),
    paymentStatus: formData.paymentStatus,
    paymentMethod: isPaid ? formData.paymentMethod : undefined,
    transactionReference: isBlank(formData.transactionReference)
      ? undefined
      : formData.transactionReference.trim(),
    amountPaid: isPaid ? undefined : 0,
    items: formData.items.map((item) => ({
      productId: Number(item.productId),
      quantity: Number(item.quantity),
      unitPrice: Number(item.unitPrice),
      batchId: isBlank(item.batchId) ? null : Number(item.batchId),
      discountType: item.discountType || "NONE",
      discountValue: Number(item.discountValue || 0),
      taxRate: Number(item.taxRate || 0),
    })),
  };
}

export const usePosBillingStore = create((set, get) => ({
  formData: emptyBill(),
  errors: {},
  error: null,
  bills: [],
  heldBills: [],
  lastBill: null,
  nextBillNumber: "",
  loadingBills: false,
  loadingHeldBills: false,
  saving: false,
  holding: false,
  cancelling: false,

  setField: (name, value) =>
    set((state) => ({
      formData: {
        ...state.formData,
        [name]: value,
        ...(name === "paymentStatus" && value === "PAID" && !state.formData.paymentMethod
          ? { paymentMethod: "CASH" }
          : {}),
      },
      errors: { ...state.errors, [name]: "" },
      error: null,
    })),

  addProduct: (product) =>
    set((state) => {
      const existingItem = state.formData.items.find(
        (item) => Number(item.productId) === Number(product.id),
      );
      const items = existingItem
        ? state.formData.items.map((item) =>
            Number(item.productId) === Number(product.id)
              ? { ...item, quantity: Number(item.quantity) + 1 }
              : item,
          )
        : [
            ...state.formData.items,
            {
              productId: product.id,
              sku: product.sku,
              name: product.name,
              isBatched: product.isBatched,
              quantity: 1,
              unitPrice: product.sellingPrice,
              discountType: "NONE",
              discountValue: 0,
              taxRate: product.taxRate || 0,
              batchId: product.batchId || "",
            },
          ];

      return {
        formData: {
          ...state.formData,
          items,
        },
        errors: { ...state.errors, items: "" },
        error: null,
      };
    }),

  setItemField: (index, name, value) =>
    set((state) => {
      const items = state.formData.items.map((item, itemIndex) =>
        itemIndex === index ? { ...item, [name]: value } : item,
      );

      return {
        formData: {
          ...state.formData,
          items,
        },
        errors: { ...state.errors, [`items.${index}.${name}`]: "" },
        error: null,
      };
    }),

  removeItem: (index) =>
    set((state) => {
      const items = state.formData.items.filter((_, itemIndex) => itemIndex !== index);
      return {
        formData: {
          ...state.formData,
          items,
        },
      };
    }),

  resetBill: () => set({ formData: emptyBill(), errors: {}, error: null }),

  fetchNextBillNumber: async () => {
    try {
      const response = await api.get("settings/number-preview", {
        params: { type: "bill" },
      });
      set({ nextBillNumber: response.data?.number || "" });
    } catch {
      set({ nextBillNumber: "" });
    }
  },

  fetchHeldBills: async () => {
    try {
      set({ loadingHeldBills: true, error: null });
      const response = await api.get("pos-bills/held");
      set({ heldBills: response.data || [], loadingHeldBills: false });
    } catch (error) {
      set({
        heldBills: [],
        loadingHeldBills: false,
        error: error.response?.data?.message || "Failed to fetch held bills",
      });
    }
  },

  fetchBills: async () => {
    try {
      set({ loadingBills: true, error: null });
      const response = await api.get("pos-bills");
      set({ bills: response.data || [], loadingBills: false });
    } catch (error) {
      set({
        bills: [],
        loadingBills: false,
        error: error.response?.data?.message || "Failed to fetch POS bills",
      });
    }
  },

  loadHeldBill: (bill) =>
    set({
      formData: {
        heldBillId: bill.id,
        invoiceNumber: bill.invoiceNumber || "",
        customerId: bill.customerId || "",
        warehouseId: bill.items?.[0]?.warehouseId || "",
        paymentStatus: "PAID",
        paymentMethod: "CASH",
        transactionReference: "",
        items: (bill.items || []).map((item) => ({
          productId: item.productId,
          sku: item.product?.sku || "",
          name: item.product?.name || `Product #${item.productId}`,
          isBatched: Boolean(item.product?.isBatched || item.batchId),
          quantity: item.quantity,
          unitPrice: item.unitPrice,
          discountType: item.discountType || "NONE",
          discountValue: item.discountValue || 0,
          taxRate: item.taxRate ?? item.product?.taxRate ?? 0,
          batchId: item.batchId || "",
        })),
      },
      errors: {},
      error: null,
    }),

  validate: () => {
    const { formData } = get();
    const errors = {};

    if (!isPositiveInteger(formData.warehouseId)) {
      errors.warehouseId = "Warehouse is required";
    }

    if (!["UNPAID", "PAID"].includes(formData.paymentStatus)) {
      errors.paymentStatus = "Payment status is required";
    }

    if (
      formData.paymentStatus === "PAID" &&
      !PAYMENT_METHODS.includes(formData.paymentMethod)
    ) {
      errors.paymentMethod = "Payment method is required";
    }

    if (formData.items.length === 0) {
      errors.items = "Add at least one product";
    }

    formData.items.forEach((item, index) => {
      if (!isPositiveInteger(item.productId)) {
        errors[`items.${index}.productId`] = "Product is required";
      }
      if (!isPositiveInteger(item.quantity)) {
        errors[`items.${index}.quantity`] = "Quantity must be at least 1";
      }
      if (!isPositiveNumber(item.unitPrice)) {
        errors[`items.${index}.unitPrice`] = "Price must be greater than 0";
      }
      if (!["NONE", "PERCENTAGE", "FLAT"].includes(item.discountType || "NONE")) {
        errors[`items.${index}.discountType`] = "Discount type is invalid";
      }
      if (Number(item.discountValue || 0) < 0) {
        errors[`items.${index}.discountValue`] = "Discount cannot be negative";
      }
      if ((item.discountType || "NONE") === "PERCENTAGE" && Number(item.discountValue || 0) > 100) {
        errors[`items.${index}.discountValue`] = "Discount cannot exceed 100%";
      }
      if (item.isBatched && !isPositiveInteger(item.batchId)) {
        errors[`items.${index}.batchId`] = "Batch is required";
      }
    });

    set({ errors, error: null });
    return Object.keys(errors).length === 0;
  },

  saveBill: async () => {
    try {
      const { formData, resetBill } = get();
      set({ saving: true, error: null });
      const response = await api.post("pos-bills", normalizeBill(formData), {
        suppressSuccessToast: true,
      });
      set({ lastBill: response.data, saving: false });
      resetBill();
      await get().fetchNextBillNumber();
      await get().fetchHeldBills();
      await get().fetchBills();
      return response.data;
    } catch (error) {
      set({
        error: error.response?.data?.message || "Failed to save POS bill",
        saving: false,
      });
    }
  },

  holdBill: async () => {
    try {
      const { formData, resetBill } = get();
      set({ holding: true, error: null });
      const response = await api.post("pos-bills/hold", normalizeBill(formData));
      set({ lastBill: response.data, holding: false });
      resetBill();
      await get().fetchNextBillNumber();
      await get().fetchHeldBills();
      await get().fetchBills();
      return response.data;
    } catch (error) {
      set({
        error: error.response?.data?.message || "Failed to hold POS bill",
        holding: false,
      });
    }
  },

  cancelBill: async () => {
    try {
      const { formData, resetBill } = get();
      set({ cancelling: true, error: null });
      const response = await api.post("pos-bills/cancel", normalizeBill(formData));
      set({ lastBill: response.data, cancelling: false });
      resetBill();
      await get().fetchNextBillNumber();
      await get().fetchHeldBills();
      await get().fetchBills();
      return response.data;
    } catch (error) {
      set({
        error: error.response?.data?.message || "Failed to cancel POS bill",
        cancelling: false,
      });
    }
  },

  cancelExistingBill: async (id) => {
    try {
      set({ cancelling: true, error: null });
      const response = await api.post(`pos-bills/${id}/cancel`);
      set({ lastBill: response.data, cancelling: false });
      await get().fetchBills();
      return response.data;
    } catch (error) {
      set({
        error: error.response?.data?.message || "Failed to cancel POS bill",
        cancelling: false,
      });
    }
  },

  discardHeldBill: async (id) => {
    try {
      await api.delete(`pos-bills/held/${id}`);
      const { formData, resetBill } = get();
      if (Number(formData.heldBillId) === Number(id)) {
        resetBill();
      }
      await get().fetchHeldBills();
      await get().fetchBills();
      return true;
    } catch (error) {
      set({
        error: error.response?.data?.message || "Failed to discard held bill",
      });
      return false;
    }
  },
}));
