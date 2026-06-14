import { create } from "zustand";
import api from "../api/axiosInstance.js";

const PAYMENT_STATUSES = ["HELD", "UNPAID", "PARTIAL", "PAID", "REFUNDED", "CANCELLED"];

function emptyItem() {
  return {
    productId: "",
    warehouseId: "",
    batchId: "",
    quantity: "1",
    unitPrice: "",
  };
}

function emptyFormData() {
  return {
    customerId: "",
    salesOrderId: "",
    invoiceNumber: "",
    invoiceDate: new Date().toISOString().slice(0, 10),
    paymentStatus: "UNPAID",
    holdNotes: "",
    items: [emptyItem()],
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

function optionalString(value) {
  return isBlank(value) ? undefined : String(value).trim();
}

function optionalId(value) {
  return isBlank(value) ? null : Number(value);
}

function normalizeItem(item) {
  return {
    productId: Number(item.productId),
    warehouseId: Number(item.warehouseId),
    batchId: optionalId(item.batchId),
    quantity: Number(item.quantity),
    unitPrice: isBlank(item.unitPrice) ? undefined : Number(item.unitPrice),
  };
}

function normalizeInvoice(formData, includeItems = true) {
  return {
    customerId: Number(formData.customerId),
    salesOrderId: optionalId(formData.salesOrderId),
    invoiceNumber: optionalString(formData.invoiceNumber),
    invoiceDate: isBlank(formData.invoiceDate) ? null : String(formData.invoiceDate).slice(0, 10),
    paymentStatus: formData.paymentStatus,
    holdNotes: optionalString(formData.holdNotes),
    ...(includeItems
      ? {
          items: formData.items
            .filter((item) => item.productId || item.warehouseId || item.quantity || item.unitPrice)
            .map(normalizeItem),
        }
      : {}),
  };
}

export const useInvoiceStore = create((set, get) => ({
  data: [],
  detail: null,
  error: null,
  loading: false,
  formData: emptyFormData(),
  errors: {},
  addItemData: emptyItem(),
  addItemErrors: {},
  search: "",
  page: 1,
  limit: 10,
  total: 0,
  totalPages: 0,

  setSearch: (search) => {
    set({ search, page: 1 });
    get().fetchInvoices();
  },

  setPage: (page) => {
    set({ page });
    get().fetchInvoices();
  },

  fetchInvoices: async () => {
    try {
      const { search, page, limit } = get();
      set({ loading: true, error: null });
      const response = await api.get("invoices", { params: { search, page, limit } });
      const result = response.data;
      set({
        data: result.data || [],
        page: result.pagination?.page || 1,
        limit: result.pagination?.limit || 10,
        total: result.pagination?.total || 0,
        totalPages: result.pagination?.totalPages || 0,
        loading: false,
      });
    } catch (error) {
      set({
        data: [],
        total: 0,
        totalPages: 0,
        error: error.response?.data?.message || "Failed to fetch invoices",
        loading: false,
      });
    }
  },

  fetchInvoice: async (id) => {
    try {
      const response = await api.get(`invoices/${id}`);
      set({ detail: response.data, error: null });
      return response.data;
    } catch (error) {
      set({ detail: null, error: error.response?.data?.message || "Failed to fetch invoice" });
    }
  },

  setField: (name, value) =>
    set((state) => ({
      formData: { ...state.formData, [name]: value },
      errors: { ...state.errors, [name]: "" },
      error: null,
    })),

  setItemField: (index, name, value) =>
    set((state) => ({
      formData: {
        ...state.formData,
        items: state.formData.items.map((item, itemIndex) =>
          itemIndex === index ? { ...item, [name]: value } : item,
        ),
      },
      errors: { ...state.errors, [`items.${index}.${name}`]: "" },
      error: null,
    })),

  addFormItem: () =>
    set((state) => ({
      formData: { ...state.formData, items: [...state.formData.items, emptyItem()] },
    })),

  removeFormItem: (index) =>
    set((state) => ({
      formData: {
        ...state.formData,
        items:
          state.formData.items.length === 1
            ? [emptyItem()]
            : state.formData.items.filter((_, itemIndex) => itemIndex !== index),
      },
    })),

  validate: ({ includeItems = true } = {}) => {
    const { formData } = get();
    const errors = {};
    if (!isPositiveInteger(formData.customerId)) errors.customerId = "Customer is required";
    if (!PAYMENT_STATUSES.includes(formData.paymentStatus)) errors.paymentStatus = "Payment status is invalid";
    if (formData.invoiceNumber.trim().length > 50) errors.invoiceNumber = "Invoice number must be 50 characters or fewer";
    if (!isBlank(formData.salesOrderId) && !isPositiveInteger(formData.salesOrderId)) errors.salesOrderId = "Sales order is invalid";

    if (includeItems) {
      const enteredItems = formData.items.filter((item) => item.productId || item.warehouseId || item.quantity || item.unitPrice);
      if (enteredItems.length === 0) errors.items = "Add at least one item";
      formData.items.forEach((item, index) => {
        if (!item.productId && !item.warehouseId && !item.quantity && !item.unitPrice) return;
        if (!isPositiveInteger(item.productId)) errors[`items.${index}.productId`] = "Product is required";
        if (!isPositiveInteger(item.warehouseId)) errors[`items.${index}.warehouseId`] = "Warehouse is required";
        if (!isPositiveInteger(item.quantity)) errors[`items.${index}.quantity`] = "Quantity must be greater than 0";
        if (!isBlank(item.unitPrice) && !isPositiveNumber(item.unitPrice)) errors[`items.${index}.unitPrice`] = "Unit price must be greater than 0";
        if (!isBlank(item.batchId) && !isPositiveInteger(item.batchId)) errors[`items.${index}.batchId`] = "Batch is invalid";
      });

      const seenProductIds = new Set();
      formData.items.forEach((item, index) => {
        if (!item.productId) return;
        const productId = String(item.productId);
        if (seenProductIds.has(productId)) {
          errors[`items.${index}.productId`] =
            "Product is already added in another row";
        }
        seenProductIds.add(productId);
      });
    }

    set({ errors, error: null });
    return Object.keys(errors).length === 0;
  },

  resetForm: () => set({ formData: emptyFormData(), errors: {}, error: null }),

  setFormData: (invoice) =>
    set({
      formData: {
        customerId: invoice.customerId || "",
        salesOrderId: invoice.salesOrderId || "",
        invoiceNumber: invoice.invoiceNumber || "",
        invoiceDate: invoice.invoiceDate ? String(invoice.invoiceDate).slice(0, 10) : "",
        paymentStatus: invoice.paymentStatus || "UNPAID",
        holdNotes: invoice.holdNotes || "",
        items: [emptyItem()],
      },
      errors: {},
      error: null,
    }),

  loadSalesOrderItems: async (salesOrderId) => {
    if (isBlank(salesOrderId)) return;

    try {
      const response = await api.get(`sales-orders/${salesOrderId}`);
      const order = response.data;
      const items = (order.items || []).map((item) => {
        const activeReservation = (item.reservations || []).find(
          (reservation) => reservation.status === "ACTIVE",
        );
        const remainingQuantity = Math.max(
          0,
          Number(item.quantityOrdered) - Number(item.quantityShipped || 0),
        );

        return {
          productId: item.productId || "",
          warehouseId: activeReservation?.warehouseId || "",
          batchId: activeReservation?.batchId || "",
          quantity: activeReservation?.quantityReserved || remainingQuantity,
          unitPrice: item.unitPrice || "",
        };
      });

      set((state) => ({
        formData: {
          ...state.formData,
          customerId: order.customerId || state.formData.customerId,
          salesOrderId,
          items: items.length > 0 ? items : [emptyItem()],
        },
        errors: {},
        error: null,
      }));
    } catch (error) {
      set({
        error:
          error.response?.data?.message ||
          "Failed to load sales order items",
      });
    }
  },

  createInvoice: async () => {
    try {
      const { formData, fetchInvoices, resetForm } = get();
      const response = await api.post("invoices", normalizeInvoice(formData));
      await fetchInvoices();
      resetForm();
      return response.data;
    } catch (error) {
      set({ error: error.response?.data?.message || "Failed to create invoice" });
    }
  },

  editInvoice: async (id) => {
    try {
      const { formData, fetchInvoices, resetForm } = get();
      const response = await api.put(`invoices/${id}`, normalizeInvoice(formData, false));
      await fetchInvoices();
      resetForm();
      return response.data;
    } catch (error) {
      set({ error: error.response?.data?.message || "Failed to update invoice" });
    }
  },

  deleteInvoice: async (id) => {
    try {
      await api.delete(`invoices/${id}`);
      await get().fetchInvoices();
      return true;
    } catch (error) {
      set({ error: error.response?.data?.message || "Failed to delete invoice" });
      return false;
    }
  },

  setAddItemField: (name, value) =>
    set((state) => ({
      addItemData: { ...state.addItemData, [name]: value },
      addItemErrors: { ...state.addItemErrors, [name]: "" },
      error: null,
    })),

  validateAddItem: () => {
    const { addItemData } = get();
    const errors = {};
    if (!isPositiveInteger(addItemData.productId)) errors.productId = "Product is required";
    if (!isPositiveInteger(addItemData.warehouseId)) errors.warehouseId = "Warehouse is required";
    if (!isPositiveInteger(addItemData.quantity)) errors.quantity = "Quantity must be greater than 0";
    if (!isBlank(addItemData.unitPrice) && !isPositiveNumber(addItemData.unitPrice)) errors.unitPrice = "Unit price must be greater than 0";
    if (!isBlank(addItemData.batchId) && !isPositiveInteger(addItemData.batchId)) errors.batchId = "Batch is invalid";
    set({ addItemErrors: errors, error: null });
    return Object.keys(errors).length === 0;
  },

  resetAddItemForm: () => set({ addItemData: emptyItem(), addItemErrors: {} }),

  addInvoiceItem: async (invoiceId) => {
    try {
      const { addItemData, fetchInvoice, fetchInvoices, resetAddItemForm } = get();
      const response = await api.post(`invoices/${invoiceId}/items`, normalizeItem(addItemData));
      await fetchInvoice(invoiceId);
      await fetchInvoices();
      resetAddItemForm();
      return response.data;
    } catch (error) {
      set({ error: error.response?.data?.message || "Failed to add invoice item" });
    }
  },

  confirmInvoice: async (invoiceId) => {
    try {
      const response = await api.post(`invoices/${invoiceId}/confirm`);
      await get().fetchInvoices();
      return response.data;
    } catch (error) {
      set({ error: error.response?.data?.message || "Failed to confirm invoice stock" });
    }
  },
}));
