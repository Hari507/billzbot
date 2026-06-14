import { create } from "zustand";
import api from "../api/axiosInstance.js";

const SERIAL_STATUSES = ["AVAILABLE", "RESERVED", "SOLD", "DAMAGED", "RETURNED"];

function createEmptyFormData() {
  return {
    productId: "",
    warehouseId: "",
    batchId: "",
    serialNumber: "",
    serialBarcode: "",
    status: "AVAILABLE",
  };
}

function isBlank(value) {
  return value === undefined || value === null || String(value).trim() === "";
}

function toOptionalInteger(value) {
  return isBlank(value) ? null : Number(value);
}

function trimOrNull(value) {
  return isBlank(value) ? null : String(value).trim();
}

function isPositiveInteger(value) {
  return Number.isInteger(Number(value)) && Number(value) > 0;
}

function normalizeSerializedItemPayload(formData) {
  return {
    productId: Number(formData.productId),
    warehouseId: Number(formData.warehouseId),
    batchId: toOptionalInteger(formData.batchId),
    serialNumber: formData.serialNumber.trim(),
    serialBarcode: trimOrNull(formData.serialBarcode),
    status: SERIAL_STATUSES.includes(formData.status)
      ? formData.status
      : "AVAILABLE",
  };
}

export const useSerializedItemStore = create((set, get) => ({
  data: [],
  loading: false,
  error: null,
  formData: createEmptyFormData(),
  errors: {},

  search: "",
  page: 1,
  limit: 10,
  total: 0,
  totalPages: 0,

  setSearch: (search) => {
    set({ search, page: 1 });
    get().fetchSerializedItems();
  },

  setPage: (page) => {
    set({ page });
    get().fetchSerializedItems();
  },

  fetchSerializedItems: async () => {
    try {
      const { search, page, limit } = get();
      set({ loading: true, error: null });

      const response = await api.get("serialized-items", {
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
          error.response?.data?.message || "Failed to fetch serialized items",
        loading: false,
      });
    }
  },

  setField: (name, value) =>
    set((state) => ({
      formData: { ...state.formData, [name]: value },
      errors: { ...state.errors, [name]: "" },
    })),

  validate: () => {
    const { formData } = get();
    const errors = {};

    if (!isPositiveInteger(formData.productId)) {
      errors.productId = "Product is required";
    }

    if (!isPositiveInteger(formData.warehouseId)) {
      errors.warehouseId = "Warehouse is required";
    }

    if (!isBlank(formData.batchId) && !isPositiveInteger(formData.batchId)) {
      errors.batchId = "Batch is invalid";
    }

    if (!formData.serialNumber.trim()) {
      errors.serialNumber = "Serial number is required";
    } else if (formData.serialNumber.trim().length > 120) {
      errors.serialNumber = "Serial number must be 120 characters or fewer";
    }

    if (formData.serialBarcode.trim().length > 120) {
      errors.serialBarcode = "Serial barcode must be 120 characters or fewer";
    }

    if (!SERIAL_STATUSES.includes(formData.status)) {
      errors.status = "Status is invalid";
    }

    set({ errors });
    return Object.keys(errors).length === 0;
  },

  resetForm: () => set({ formData: createEmptyFormData(), errors: {} }),

  setFormData: (item) =>
    set({
      formData: {
        productId: item.productId || "",
        warehouseId: item.warehouseId || "",
        batchId: item.batchId || "",
        serialNumber: item.serialNumber || "",
        serialBarcode: item.serialBarcode || "",
        status: item.status || "AVAILABLE",
      },
      errors: {},
    }),

  createSerializedItem: async () => {
    try {
      const { formData, fetchSerializedItems, resetForm } = get();
      const response = await api.post(
        "serialized-items",
        normalizeSerializedItemPayload(formData),
      );
      await fetchSerializedItems();
      resetForm();
      return response.data;
    } catch (error) {
      set({
        error:
          error.response?.data?.message || "Failed to create serialized item",
      });
    }
  },

  editSerializedItem: async (id) => {
    try {
      const { formData, fetchSerializedItems, resetForm } = get();
      const response = await api.put(
        `serialized-items/${id}`,
        normalizeSerializedItemPayload(formData),
      );
      await fetchSerializedItems();
      resetForm();
      return response.data;
    } catch (error) {
      set({
        error:
          error.response?.data?.message || "Failed to update serialized item",
      });
    }
  },

  deleteSerializedItem: async (id) => {
    try {
      await api.delete(`serialized-items/${id}`);
      await get().fetchSerializedItems();
      return true;
    } catch (error) {
      set({
        error:
          error.response?.data?.message || "Failed to delete serialized item",
      });
      return false;
    }
  },
}));
