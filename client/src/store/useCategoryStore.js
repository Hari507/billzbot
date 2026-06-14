import { create } from "zustand";
import api from "../api/axiosInstance.js";

export const useCategoryStore = create((set, get) => ({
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
    get().fetchCategories();
  },

  setPage: (page) => {
    set({ page });
    get().fetchCategories();
  },

  fetchCategories: async () => {
    try {
      const { search, page, limit } = get();

      set({ loading: true, error: null });

      const response = await api.get("categories", {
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
        error: error.response?.data?.message || "Failed to fetch categories",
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
  setFormData: (category) =>
    set({
      formData: {
        name: category.name || "",
        description: category.description || "",
        isActive: category.isActive ?? true,
      },
      errors: {},
    }),

  createCategory: async () => {
    try {
      const { formData, fetchCategories, resetForm } = get();

      const response = await api.post("categories", formData);

      await fetchCategories();
      resetForm();
      return response.data;
    } catch (error) {
      set({
        error: error.response?.data?.message || "Failed to create category",
      });
    }
  },

  editCategory: async (id) => {
    try {
      const { formData, fetchCategories, resetForm } = get();

      const response = await api.put(`categories/${id}`, formData);

      await fetchCategories();
      resetForm();

      return response.data;
    } catch (error) {
      set({
        error: error.response?.data?.message || "Failed to update category",
      });
    }
  },

  deleteCategory: async (id) => {
    try {
      const { fetchCategories } = get();

      await api.delete(`categories/${id}`);

      await fetchCategories();

      return true;
    } catch (error) {
      set({
        error: error.response?.data?.message || "Failed to delete category",
      });

      return false;
    }
  },
}));
