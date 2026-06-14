import { create } from "zustand";
import api from "../api/axiosInstance.js";

const ORDER_STATUSES = [
  "DRAFT",
  "ORDERED",
  "PARTIALLY_RECEIVED",
  "RECEIVED",
  "CANCELLED",
];

function createEmptyItem() {
  return {
    productId: "",
    quantityOrdered: "1",
    unitCost: "",
  };
}

function createEmptyFormData() {
  return {
    supplierId: "",
    orderNumber: "",
    orderDate: new Date().toISOString().slice(0, 10),
    expectedDate: "",
    status: "DRAFT",
    items: [createEmptyItem()],
  };
}

function createEmptyAddItemData() {
  return createEmptyItem();
}

function createEmptyReceiveData() {
  return {
    warehouseId: "",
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

function toOptionalDate(value) {
  return isBlank(value) ? null : String(value).slice(0, 10);
}

function toOptionalString(value) {
  return isBlank(value) ? undefined : String(value).trim();
}

function normalizeItem(item) {
  return {
    productId: Number(item.productId),
    quantityOrdered: Number(item.quantityOrdered),
    unitCost: Number(item.unitCost),
  };
}

function normalizePurchaseOrderPayload(formData, includeItems = true) {
  return {
    supplierId: Number(formData.supplierId),
    orderNumber: toOptionalString(formData.orderNumber),
    orderDate: toOptionalDate(formData.orderDate),
    expectedDate: toOptionalDate(formData.expectedDate),
    status: formData.status,
    ...(includeItems
      ? {
          items: formData.items
            .filter(
              (item) =>
                item.productId || item.quantityOrdered || item.unitCost,
            )
            .map(normalizeItem),
        }
      : {}),
  };
}

function normalizeReceivePayload(receiveData) {
  return {
    warehouseId: Number(receiveData.warehouseId),
    items: receiveData.items
      .filter((item) => Number(item.quantity) > 0)
      .map((item) => ({
        itemId: Number(item.itemId),
        quantity: Number(item.quantity),
        batchId: isBlank(item.batchId) ? null : Number(item.batchId),
      })),
  };
}

export const usePurchaseOrderStore = create((set, get) => ({
  data: [],
  detail: null,
  loading: false,
  error: null,
  formData: createEmptyFormData(),
  errors: {},
  addItemData: createEmptyAddItemData(),
  addItemErrors: {},
  receiveData: createEmptyReceiveData(),
  receiveErrors: {},

  search: "",
  page: 1,
  limit: 10,
  total: 0,
  totalPages: 0,

  setSearch: (search) => {
    set({ search, page: 1 });
    get().fetchPurchaseOrders();
  },

  setPage: (page) => {
    set({ page });
    get().fetchPurchaseOrders();
  },

  fetchPurchaseOrders: async () => {
    try {
      const { search, page, limit } = get();
      set({ loading: true, error: null });

      const response = await api.get("purchase-orders", {
        params: { search, page, limit },
      });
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
        error:
          error.response?.data?.message || "Failed to fetch purchase orders",
        loading: false,
      });
    }
  },

  fetchPurchaseOrder: async (id) => {
    try {
      const response = await api.get(`purchase-orders/${id}`);
      set({ detail: response.data, error: null });
      return response.data;
    } catch (error) {
      set({
        detail: null,
        error:
          error.response?.data?.message || "Failed to fetch purchase order",
      });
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
      formData: {
        ...state.formData,
        items: [...state.formData.items, createEmptyItem()],
      },
    })),

  removeFormItem: (index) =>
    set((state) => ({
      formData: {
        ...state.formData,
        items:
          state.formData.items.length === 1
            ? [createEmptyItem()]
            : state.formData.items.filter((_, itemIndex) => itemIndex !== index),
      },
    })),

  validate: ({ includeItems = true } = {}) => {
    const { formData } = get();
    const errors = {};

    if (!isPositiveInteger(formData.supplierId)) {
      errors.supplierId = "Supplier is required";
    }

    if (formData.orderNumber.trim().length > 50) {
      errors.orderNumber = "Order number must be 50 characters or fewer";
    }

    if (!ORDER_STATUSES.includes(formData.status)) {
      errors.status = "Status is invalid";
    }

    if (includeItems) {
      const enteredItems = formData.items.filter(
        (item) => item.productId || item.quantityOrdered || item.unitCost,
      );

      if (enteredItems.length === 0) {
        errors.items = "Add at least one item";
      }

      formData.items.forEach((item, index) => {
        if (!item.productId && !item.quantityOrdered && !item.unitCost) return;

        if (!isPositiveInteger(item.productId)) {
          errors[`items.${index}.productId`] = "Product is required";
        }

        if (!isPositiveInteger(item.quantityOrdered)) {
          errors[`items.${index}.quantityOrdered`] =
            "Quantity must be greater than 0";
        }

        if (!isPositiveNumber(item.unitCost)) {
          errors[`items.${index}.unitCost`] = "Unit cost must be greater than 0";
        }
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

  resetForm: () =>
    set({ formData: createEmptyFormData(), errors: {}, error: null }),

  setFormData: (order) =>
    set({
      formData: {
        supplierId: order.supplierId || "",
        orderNumber: order.orderNumber || "",
        orderDate: order.orderDate ? String(order.orderDate).slice(0, 10) : "",
        expectedDate: order.expectedDate || "",
        status: order.status || "DRAFT",
        items: [createEmptyItem()],
      },
      errors: {},
      error: null,
    }),

  createPurchaseOrder: async () => {
    try {
      const { formData, fetchPurchaseOrders, resetForm } = get();
      set({ error: null });
      const response = await api.post(
        "purchase-orders",
        normalizePurchaseOrderPayload(formData),
      );
      await fetchPurchaseOrders();
      resetForm();
      return response.data;
    } catch (error) {
      set({
        error:
          error.response?.data?.message || "Failed to create purchase order",
      });
    }
  },

  editPurchaseOrder: async (id) => {
    try {
      const { formData, fetchPurchaseOrders, resetForm } = get();
      set({ error: null });
      const response = await api.put(
        `purchase-orders/${id}`,
        normalizePurchaseOrderPayload(formData, false),
      );
      await fetchPurchaseOrders();
      resetForm();
      return response.data;
    } catch (error) {
      set({
        error:
          error.response?.data?.message || "Failed to update purchase order",
      });
    }
  },

  deletePurchaseOrder: async (id) => {
    try {
      await api.delete(`purchase-orders/${id}`);
      await get().fetchPurchaseOrders();
      return true;
    } catch (error) {
      set({
        error:
          error.response?.data?.message || "Failed to delete purchase order",
      });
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

    if (!isPositiveInteger(addItemData.productId)) {
      errors.productId = "Product is required";
    }

    if (!isPositiveInteger(addItemData.quantityOrdered)) {
      errors.quantityOrdered = "Quantity must be greater than 0";
    }

    if (!isPositiveNumber(addItemData.unitCost)) {
      errors.unitCost = "Unit cost must be greater than 0";
    }

    set({ addItemErrors: errors, error: null });
    return Object.keys(errors).length === 0;
  },

  resetAddItemForm: () =>
    set({ addItemData: createEmptyAddItemData(), addItemErrors: {} }),

  addPurchaseOrderItem: async (orderId) => {
    try {
      const { addItemData, fetchPurchaseOrder, fetchPurchaseOrders, resetAddItemForm } =
        get();
      const response = await api.post(
        `purchase-orders/${orderId}/items`,
        normalizeItem(addItemData),
      );
      await fetchPurchaseOrder(orderId);
      await fetchPurchaseOrders();
      resetAddItemForm();
      return response.data;
    } catch (error) {
      set({
        error:
          error.response?.data?.message || "Failed to add purchase order item",
      });
    }
  },

  setReceiveFormData: (order) =>
    set({
      receiveData: {
        warehouseId: "",
        items: (order.items || []).map((item) => ({
          itemId: item.id,
          label: item.product?.name || `Product #${item.productId}`,
          quantityOrdered: item.quantityOrdered,
          quantityReceived: item.quantityReceived,
          quantity: Math.max(
            0,
            Number(item.quantityOrdered) - Number(item.quantityReceived),
          ),
          batchId: "",
        })),
      },
      receiveErrors: {},
      error: null,
    }),

  setReceiveField: (name, value) =>
    set((state) => ({
      receiveData: { ...state.receiveData, [name]: value },
      receiveErrors: { ...state.receiveErrors, [name]: "" },
      error: null,
    })),

  setReceiveItemField: (index, name, value) =>
    set((state) => ({
      receiveData: {
        ...state.receiveData,
        items: state.receiveData.items.map((item, itemIndex) =>
          itemIndex === index ? { ...item, [name]: value } : item,
        ),
      },
      receiveErrors: {
        ...state.receiveErrors,
        [`items.${index}.${name}`]: "",
      },
      error: null,
    })),

  validateReceive: () => {
    const { receiveData } = get();
    const errors = {};

    if (!isPositiveInteger(receiveData.warehouseId)) {
      errors.warehouseId = "Warehouse is required";
    }

    const receivableItems = receiveData.items.filter(
      (item) => Number(item.quantity) > 0,
    );

    if (receivableItems.length === 0) {
      errors.items = "Enter a quantity for at least one item";
    }

    receiveData.items.forEach((item, index) => {
      if (Number(item.quantity) === 0) return;

      const remaining =
        Number(item.quantityOrdered) - Number(item.quantityReceived);

      if (!isPositiveInteger(item.quantity)) {
        errors[`items.${index}.quantity`] = "Quantity must be greater than 0";
      } else if (Number(item.quantity) > remaining) {
        errors[`items.${index}.quantity`] =
          "Quantity cannot exceed remaining amount";
      }

      if (!isBlank(item.batchId) && !isPositiveInteger(item.batchId)) {
        errors[`items.${index}.batchId`] = "Batch is invalid";
      }
    });

    set({ receiveErrors: errors, error: null });
    return Object.keys(errors).length === 0;
  },

  receivePurchaseOrder: async (orderId) => {
    try {
      const { fetchPurchaseOrder, fetchPurchaseOrders, receiveData } = get();
      const response = await api.post(
        `purchase-orders/${orderId}/receive`,
        normalizeReceivePayload(receiveData),
      );
      await fetchPurchaseOrder(orderId);
      await fetchPurchaseOrders();
      return response.data;
    } catch (error) {
      set({
        error:
          error.response?.data?.message || "Failed to receive purchase order",
      });
    }
  },
}));
