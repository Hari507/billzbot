import { create } from "zustand";
import api from "../api/axiosInstance.js";

function createEmptyFormData() {
  return {
    code: "",
    name: "",
    location: "",
    isActive: true,
  };
}

function isBlank(value) {
  return value === undefined || value === null || String(value).trim() === "";
}

function trimOrNull(value) {
  return isBlank(value) ? null : String(value).trim();
}

function normalizeWarehousePayload(formData) {
  return {
    code: formData.code.trim().replace(/[^a-zA-Z0-9]/g, "").toUpperCase(),
    name: formData.name.trim(),
    location: trimOrNull(formData.location),
    isActive: Boolean(formData.isActive),
  };
}

export const useWarehouseStore = create((set, get) => ({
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
    get().fetchWarehouses();
  },

  setPage: (page) => {
    set({ page });
    get().fetchWarehouses();
  },

  fetchWarehouses: async () => {
    try {
      const { search, page, limit } = get();

      set({ loading: true, error: null });

      const response = await api.get("warehouses", {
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
        error: error.response?.data?.message || "Failed to fetch warehouses",
        loading: false,
      });
    }
  },

  setField: (name, value) =>
    set((state) => ({
      formData: {
        ...state.formData,
        [name]:
          name === "isActive"
            ? value === true || value === "true"
            : name === "code"
              ? value.replace(/[^a-zA-Z0-9]/g, "").toUpperCase()
              : value,
      },
      errors: {
        ...state.errors,
        [name]: "",
      },
    })),

  validate: () => {
    const { formData } = get();
    const errors = {};
    const code = formData.code.trim();
    const name = formData.name.trim();
    const location = formData.location.trim();

    if (!code) {
      errors.code = "Code is required";
    } else if (code.length > 30) {
      errors.code = "Code must be 30 characters or fewer";
    } else if (!/^[A-Z0-9]+$/.test(code)) {
      errors.code = "Code must contain only uppercase letters and numbers";
    }

    if (!name) {
      errors.name = "Name is required";
    } else if (name.length > 120) {
      errors.name = "Name must be 120 characters or fewer";
    }

    if (location.length > 255) {
      errors.location = "Location must be 255 characters or fewer";
    }

    set({ errors });
    return Object.keys(errors).length === 0;
  },

  resetForm: () =>
    set({
      formData: createEmptyFormData(),
      errors: {},
    }),

  setFormData: (warehouse) =>
    set({
      formData: {
        code: warehouse.code || "",
        name: warehouse.name || "",
        location: warehouse.location || "",
        isActive: warehouse.isActive ?? true,
      },
      errors: {},
    }),

  createWarehouse: async () => {
    try {
      const { formData, fetchWarehouses, resetForm } = get();

      const response = await api.post(
        "warehouses",
        normalizeWarehousePayload(formData),
      );

      await fetchWarehouses();
      resetForm();
      return response.data;
    } catch (error) {
      set({
        error: error.response?.data?.message || "Failed to create warehouse",
      });
    }
  },

  editWarehouse: async (id) => {
    try {
      const { formData, fetchWarehouses, resetForm } = get();

      const response = await api.put(
        `warehouses/${id}`,
        normalizeWarehousePayload(formData),
      );

      await fetchWarehouses();
      resetForm();
      return response.data;
    } catch (error) {
      set({
        error: error.response?.data?.message || "Failed to update warehouse",
      });
    }
  },

  deleteWarehouse: async (id) => {
    try {
      const { fetchWarehouses } = get();

      await api.delete(`warehouses/${id}`);
      await fetchWarehouses();

      return true;
    } catch (error) {
      set({
        error: error.response?.data?.message || "Failed to delete warehouse",
      });

      return false;
    }
  },
}));
