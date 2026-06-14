import { create } from "zustand";
import api from "../api/axiosInstance.js";

export const useBrandStore = create((set, get) => ({
  data: [],
  loading: false,
  error: null,
  formData: {
    name: "",
    description: "",
    isActive: true,
  },

  errors: {},

  search: "",
  page: 1,
  limit: 10,
  total: 0,
  totalPages: 0,

  setSearch: (search) => {
    set({ search, page: 1 });
    get().fetchBrands();
  },

  setPage: (page) => {
    set({ page });
    get().fetchBrands();
  },

  fetchBrands: async () => {
    try {
      const { search, page, limit } = get();

      set({ loading: true, error: null });

      const response = await api.get("brands", {
        params: {
          search,
          page,
          limit,
        },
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
        error: error.response?.data?.message || "Failed to fetch brands",
        loading: false,
      });
    }
  },

  setField: (name, value) =>
    set((state) => ({
      formData: {
        ...state.formData,
        [name]: value,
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

    if (!formData.description.trim()) {
      errors.description = "Description is required";
    }

    set({ errors });

    return Object.keys(errors).length === 0;
  },

  resetForm: () =>
    set({
      formData: {
        name: "",
        description: "",
        isActive: true,
      },
      errors: {},
    }),
  setFormData: (brand) =>
    set({
      formData: {
        name: brand.name || "",
        description: brand.description || "",
        isActive: brand.isActive ?? true,
      },
      errors: {},
    }),

  createBrand: async () => {
    try {
      const { formData, fetchBrands, resetForm } = get();

      const response = await api.post("brands", formData);

      await fetchBrands();
      resetForm();
      return response.data;
    } catch (error) {
      set({
        error: error.response?.data?.message || "Failed to create brand",
      });
    }
  },

  editBrand: async (id) => {
    try {
      const { formData, fetchBrands, resetForm } = get();

      const response = await api.put(`brands/${id}`, formData);

      await fetchBrands();
      resetForm();

      return response.data;
    } catch (error) {
      set({
        error: error.response?.data?.message || "Failed to update brand",
      });
    }
  },

  deleteBrand: async (id) => {
    try {
      const { fetchBrands } = get();

      await api.delete(`brands/${id}`);

      await fetchBrands();

      return true;
    } catch (error) {
      set({
        error: error.response?.data?.message || "Failed to delete brand",
      });

      return false;
    }
  },
}));
