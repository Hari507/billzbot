import { create } from "zustand";
import api from "../api/axiosInstance.js";

const emptyForm = {
  name: "",
  code: "",
  description: "",
  isActive: true,
};

export const useUnitStore = create((set, get) => ({
  data: [],
  loading: false,
  error: null,
  formData: emptyForm,
  errors: {},
  search: "",
  page: 1,
  limit: 10,
  total: 0,
  totalPages: 0,

  setSearch: (search) => {
    set({ search, page: 1 });
    get().fetchUnits();
  },

  setPage: (page) => {
    set({ page });
    get().fetchUnits();
  },

  fetchUnits: async () => {
    try {
      const { search, page, limit } = get();
      set({ loading: true, error: null });

      const response = await api.get("units", {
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
        error: error.response?.data?.message || "Failed to fetch units",
        loading: false,
      });
    }
  },

  setField: (name, value) =>
    set((state) => ({
      formData: {
        ...state.formData,
        [name]: name === "isActive" ? value === "true" : value,
      },
      errors: {
        ...state.errors,
        [name]: "",
      },
    })),

  validate: () => {
    const { formData } = get();
    const errors = {};

    if (!formData.name.trim()) {
      errors.name = "Name is required";
    }

    if (!formData.code.trim()) {
      errors.code = "Code is required";
    }

    set({ errors });
    return Object.keys(errors).length === 0;
  },

  resetForm: () => set({ formData: emptyForm, errors: {} }),

  setFormData: (unit) =>
    set({
      formData: {
        name: unit.name || "",
        code: unit.code || "",
        description: unit.description || "",
        isActive: unit.isActive ?? true,
      },
      errors: {},
    }),

  createUnit: async () => {
    try {
      const { formData, fetchUnits, resetForm } = get();
      const response = await api.post("units", formData);
      await fetchUnits();
      resetForm();
      return response.data;
    } catch (error) {
      set({ error: error.response?.data?.message || "Failed to create unit" });
    }
  },

  editUnit: async (id) => {
    try {
      const { formData, fetchUnits, resetForm } = get();
      const response = await api.put(`units/${id}`, formData);
      await fetchUnits();
      resetForm();
      return response.data;
    } catch (error) {
      set({ error: error.response?.data?.message || "Failed to update unit" });
    }
  },

  deleteUnit: async (id) => {
    try {
      await api.delete(`units/${id}`);
      await get().fetchUnits();
      return true;
    } catch (error) {
      set({ error: error.response?.data?.message || "Failed to delete unit" });
      return false;
    }
  },
}));
