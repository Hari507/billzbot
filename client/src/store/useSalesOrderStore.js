import { create } from "zustand";
import api from "../api/axiosInstance.js";

const SALES_ORDER_STATUSES = [
  "DRAFT",
  "CONFIRMED",
  "PARTIALLY_SHIPPED",
  "SHIPPED",
  "DELIVERED",
  "CANCELLED",
];

function emptyItem() {
  return { productId: "", quantityOrdered: "1", unitPrice: "" };
}

function emptyFormData() {
  return {
    customerId: "",
    orderNumber: "",
    orderDate: new Date().toISOString().slice(0, 10),
    status: "DRAFT",
    items: [emptyItem()],
  };
}

function emptyReserveData() {
  return { warehouseId: "", items: [] };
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

function optionalDate(value) {
  return isBlank(value) ? null : String(value).slice(0, 10);
}

function normalizeItem(item) {
  return {
    productId: Number(item.productId),
    quantityOrdered: Number(item.quantityOrdered),
    unitPrice: Number(item.unitPrice),
  };
}

function normalizeOrder(formData, includeItems = true) {
  return {
    customerId: Number(formData.customerId),
    orderNumber: optionalString(formData.orderNumber),
    orderDate: optionalDate(formData.orderDate),
    status: formData.status,
    ...(includeItems
      ? {
          items: formData.items
            .filter((item) => item.productId || item.quantityOrdered || item.unitPrice)
            .map(normalizeItem),
        }
      : {}),
  };
}

function normalizeReserve(data) {
  return {
    warehouseId: Number(data.warehouseId),
    items: data.items
      .filter((item) => Number(item.quantity) > 0)
      .map((item) => ({
        itemId: Number(item.itemId),
        quantity: Number(item.quantity),
        batchId: isBlank(item.batchId) ? null : Number(item.batchId),
      })),
  };
}

export const useSalesOrderStore = create((set, get) => ({
  data: [],
  detail: null,
  error: null,
  loading: false,
  formData: emptyFormData(),
  errors: {},
  addItemData: emptyItem(),
  addItemErrors: {},
  reserveData: emptyReserveData(),
  reserveErrors: {},
  search: "",
  page: 1,
  limit: 10,
  total: 0,
  totalPages: 0,

  setSearch: (search) => {
    set({ search, page: 1 });
    get().fetchSalesOrders();
  },

  setPage: (page) => {
    set({ page });
    get().fetchSalesOrders();
  },

  fetchSalesOrders: async () => {
    try {
      const { search, page, limit } = get();
      set({ loading: true, error: null });
      const response = await api.get("sales-orders", { params: { search, page, limit } });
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
        error: error.response?.data?.message || "Failed to fetch sales orders",
        loading: false,
      });
    }
  },

  fetchSalesOrder: async (id) => {
    try {
      const response = await api.get(`sales-orders/${id}`);
      set({ detail: response.data, error: null });
      return response.data;
    } catch (error) {
      set({ detail: null, error: error.response?.data?.message || "Failed to fetch sales order" });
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
    if (formData.orderNumber.trim().length > 50) errors.orderNumber = "Order number must be 50 characters or fewer";
    if (!SALES_ORDER_STATUSES.includes(formData.status)) errors.status = "Status is invalid";

    if (includeItems) {
      const enteredItems = formData.items.filter((item) => item.productId || item.quantityOrdered || item.unitPrice);
      if (enteredItems.length === 0) errors.items = "Add at least one item";

      formData.items.forEach((item, index) => {
        if (!item.productId && !item.quantityOrdered && !item.unitPrice) return;
        if (!isPositiveInteger(item.productId)) errors[`items.${index}.productId`] = "Product is required";
        if (!isPositiveInteger(item.quantityOrdered)) errors[`items.${index}.quantityOrdered`] = "Quantity must be greater than 0";
        if (!isPositiveNumber(item.unitPrice)) errors[`items.${index}.unitPrice`] = "Unit price must be greater than 0";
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

  setFormData: (order) =>
    set({
      formData: {
        customerId: order.customerId || "",
        orderNumber: order.orderNumber || "",
        orderDate: order.orderDate ? String(order.orderDate).slice(0, 10) : "",
        status: order.status || "DRAFT",
        items: [emptyItem()],
      },
      errors: {},
      error: null,
    }),

  createSalesOrder: async () => {
    try {
      const { formData, fetchSalesOrders, resetForm } = get();
      set({ error: null });
      const response = await api.post("sales-orders", normalizeOrder(formData));
      await fetchSalesOrders();
      resetForm();
      return response.data;
    } catch (error) {
      set({ error: error.response?.data?.message || "Failed to create sales order" });
    }
  },

  editSalesOrder: async (id) => {
    try {
      const { formData, fetchSalesOrders, resetForm } = get();
      set({ error: null });
      const response = await api.put(`sales-orders/${id}`, normalizeOrder(formData, false));
      await fetchSalesOrders();
      resetForm();
      return response.data;
    } catch (error) {
      set({ error: error.response?.data?.message || "Failed to update sales order" });
    }
  },

  deleteSalesOrder: async (id) => {
    try {
      await api.delete(`sales-orders/${id}`);
      await get().fetchSalesOrders();
      return true;
    } catch (error) {
      set({ error: error.response?.data?.message || "Failed to delete sales order" });
      return false;
    }
  },

  confirmSalesOrder: async (id) => {
    try {
      const response = await api.post(`sales-orders/${id}/confirm`);
      await get().fetchSalesOrders();
      return response.data;
    } catch (error) {
      set({ error: error.response?.data?.message || "Failed to confirm sales order" });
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
    if (!isPositiveInteger(addItemData.quantityOrdered)) errors.quantityOrdered = "Quantity must be greater than 0";
    if (!isPositiveNumber(addItemData.unitPrice)) errors.unitPrice = "Unit price must be greater than 0";
    set({ addItemErrors: errors, error: null });
    return Object.keys(errors).length === 0;
  },

  resetAddItemForm: () => set({ addItemData: emptyItem(), addItemErrors: {} }),

  addSalesOrderItem: async (orderId) => {
    try {
      const { addItemData, fetchSalesOrder, fetchSalesOrders, resetAddItemForm } = get();
      const response = await api.post(`sales-orders/${orderId}/items`, normalizeItem(addItemData));
      await fetchSalesOrder(orderId);
      await fetchSalesOrders();
      resetAddItemForm();
      return response.data;
    } catch (error) {
      set({ error: error.response?.data?.message || "Failed to add sales order item" });
    }
  },

  setReserveFormData: (order) =>
    set({
      reserveData: {
        warehouseId: "",
        items: (order.items || []).map((item) => ({
          itemId: item.id,
          label: item.product?.name || `Product #${item.productId}`,
          quantityOrdered: item.quantityOrdered,
          quantity: Math.max(0, Number(item.quantityOrdered) - Number(item.quantityShipped || 0)),
          batchId: "",
        })),
      },
      reserveErrors: {},
      error: null,
    }),

  setReserveField: (name, value) =>
    set((state) => ({
      reserveData: { ...state.reserveData, [name]: value },
      reserveErrors: { ...state.reserveErrors, [name]: "" },
      error: null,
    })),

  setReserveItemField: (index, name, value) =>
    set((state) => ({
      reserveData: {
        ...state.reserveData,
        items: state.reserveData.items.map((item, itemIndex) =>
          itemIndex === index ? { ...item, [name]: value } : item,
        ),
      },
      reserveErrors: { ...state.reserveErrors, [`items.${index}.${name}`]: "" },
      error: null,
    })),

  validateReserve: () => {
    const { reserveData } = get();
    const errors = {};
    if (!isPositiveInteger(reserveData.warehouseId)) errors.warehouseId = "Warehouse is required";
    if (!reserveData.items.some((item) => Number(item.quantity) > 0)) errors.items = "Enter a quantity for at least one item";
    reserveData.items.forEach((item, index) => {
      if (Number(item.quantity) === 0) return;
      if (!isPositiveInteger(item.quantity)) errors[`items.${index}.quantity`] = "Quantity must be greater than 0";
      if (Number(item.quantity) > Number(item.quantityOrdered)) errors[`items.${index}.quantity`] = "Quantity cannot exceed ordered amount";
      if (!isBlank(item.batchId) && !isPositiveInteger(item.batchId)) errors[`items.${index}.batchId`] = "Batch is invalid";
    });
    set({ reserveErrors: errors, error: null });
    return Object.keys(errors).length === 0;
  },

  reserveSalesOrder: async (orderId) => {
    try {
      const { fetchSalesOrder, fetchSalesOrders, reserveData } = get();
      const response = await api.post(`sales-orders/${orderId}/reserve-stock`, normalizeReserve(reserveData));
      await fetchSalesOrder(orderId);
      await fetchSalesOrders();
      return response.data;
    } catch (error) {
      set({ error: error.response?.data?.message || "Failed to reserve sales order stock" });
    }
  },

  releaseSalesOrder: async (orderId) => {
    try {
      const response = await api.post(`sales-orders/${orderId}/release-stock`);
      await get().fetchSalesOrders();
      return response.data;
    } catch (error) {
      set({ error: error.response?.data?.message || "Failed to release sales order stock" });
    }
  },
}));
