import { create } from "zustand";
import api from "../api/axiosInstance.js";
import { generateBarcode } from "../lib/utils.js";

function createEmptyFormData() {
  return {
    productId: "",
    batchNumber: "",
    batchBarcode: "",
    manufactureDate: "",
    expiryDate: "",
  };
}

function isBlank(value) {
  return value === undefined || value === null || String(value).trim() === "";
}

function trimOrNull(value) {
  return isBlank(value) ? null : String(value).trim();
}

function normalizeProductBatchPayload(formData) {
  return {
    productId: Number(formData.productId),
    batchNumber: formData.batchNumber.trim(),
    batchBarcode: trimOrNull(formData.batchBarcode) || generateBarcode(),
    manufactureDate: trimOrNull(formData.manufactureDate),
    expiryDate: trimOrNull(formData.expiryDate),
  };
}

function getApiMessage(error, fallback) {
  return error.response?.data?.message || fallback;
}

function getProductBatchServerErrors(message, formData) {
  if (message !== "Resource already exists") {
    return { _form: message };
  }

  const duplicateMessage =
    "A batch with this product and batch number or barcode already exists";

  return {
    _form: duplicateMessage,
    batchNumber: duplicateMessage,
    ...(formData.batchBarcode ? { batchBarcode: duplicateMessage } : {}),
  };
}

export const useProductBatchStore = create((set, get) => ({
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
    get().fetchProductBatches();
  },

  setPage: (page) => {
    set({ page });
    get().fetchProductBatches();
  },

  fetchProductBatches: async () => {
    try {
      const { search, page, limit } = get();
      set({ loading: true, error: null });

      const response = await api.get("product-batches", {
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
          error.response?.data?.message || "Failed to fetch product batches",
        loading: false,
      });
    }
  },

  setField: (name, value) =>
    set((state) => ({
      formData: { ...state.formData, [name]: value },
      errors: { ...state.errors, [name]: "", _form: "" },
      error: null,
    })),

  validate: () => {
    const { formData } = get();
    const errors = {};

    if (!Number.isInteger(Number(formData.productId)) || Number(formData.productId) <= 0) {
      errors.productId = "Product is required";
    }

    if (!formData.batchNumber.trim()) {
      errors.batchNumber = "Batch number is required";
    } else if (formData.batchNumber.trim().length > 80) {
      errors.batchNumber = "Batch number must be 80 characters or fewer";
    }

    if (formData.batchBarcode.trim().length > 120) {
      errors.batchBarcode = "Batch barcode must be 120 characters or fewer";
    }

    if (
      formData.manufactureDate &&
      formData.expiryDate &&
      new Date(formData.manufactureDate) >= new Date(formData.expiryDate)
    ) {
      errors.expiryDate = "Expiry date must be after manufacture date";
    }

    set({ errors, error: null });
    return Object.keys(errors).length === 0;
  },

  resetForm: () =>
    set({ formData: createEmptyFormData(), errors: {}, error: null }),

  setFormData: (batch) =>
    set({
      formData: {
        productId: batch.productId || "",
        batchNumber: batch.batchNumber || "",
        batchBarcode: batch.batchBarcode || "",
        manufactureDate: batch.manufactureDate || "",
        expiryDate: batch.expiryDate || "",
      },
      errors: {},
    }),

  createProductBatch: async () => {
    try {
      const { formData, fetchProductBatches, resetForm } = get();
      set({ error: null, errors: {} });
      const response = await api.post(
        "product-batches",
        normalizeProductBatchPayload(formData),
      );
      await fetchProductBatches();
      resetForm();
      return response.data;
    } catch (error) {
      const { formData } = get();
      const message = getApiMessage(error, "Failed to create product batch");
      set({
        error: message,
        errors: getProductBatchServerErrors(message, formData),
      });
    }
  },

  editProductBatch: async (id) => {
    try {
      const { formData, fetchProductBatches, resetForm } = get();
      set({ error: null, errors: {} });
      const response = await api.put(
        `product-batches/${id}`,
        normalizeProductBatchPayload(formData),
      );
      await fetchProductBatches();
      resetForm();
      return response.data;
    } catch (error) {
      const { formData } = get();
      const message = getApiMessage(error, "Failed to update product batch");
      set({
        error: message,
        errors: getProductBatchServerErrors(message, formData),
      });
    }
  },

  deleteProductBatch: async (id) => {
    try {
      await api.delete(`product-batches/${id}`);
      await get().fetchProductBatches();
      return true;
    } catch (error) {
      set({
        error:
          error.response?.data?.message || "Failed to delete product batch",
      });
      return false;
    }
  },
}));
