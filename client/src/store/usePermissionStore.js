import { create } from "zustand";
import api from "../api/axiosInstance.js";

function emptyFormData() {
  return { name: "", description: "" };
}

function normalize(formData) {
  return {
    name: formData.name.trim(),
    description: formData.description.trim() || null,
  };
}

export const usePermissionStore = create((set, get) => ({
  data: [],
  formData: emptyFormData(),
  errors: {},
  error: null,
  search: "",
  page: 1,
  limit: 10,
  total: 0,
  totalPages: 0,

  setSearch: (search) => {
    set({ search, page: 1 });
    get().fetchPermissions();
  },

  setPage: (page) => {
    set({ page });
    get().fetchPermissions();
  },

  fetchPermissions: async () => {
    try {
      const { search, page, limit } = get();
      const response = await api.get("permissions", { params: { search, page, limit } });
      const result = response.data;
      set({
        data: result.data || [],
        page: result.pagination?.page || 1,
        limit: result.pagination?.limit || 10,
        total: result.pagination?.total || 0,
        totalPages: result.pagination?.totalPages || 0,
        error: null,
      });
    } catch (error) {
      set({
        data: [],
        error: error.response?.data?.message || "Failed to fetch permissions",
      });
    }
  },

  fetchPermissionOptions: async () => {
    const response = await api.get("permissions", { params: { page: 1, limit: 1000 } });
    return response.data?.data || [];
  },

  setField: (name, value) =>
    set((state) => ({
      formData: { ...state.formData, [name]: value },
      errors: { ...state.errors, [name]: "" },
      error: null,
    })),

  validate: () => {
    const { formData } = get();
    const errors = {};
    if (!formData.name.trim()) errors.name = "Permission name is required";
    if (formData.name.trim().length > 160) errors.name = "Name must be 160 characters or fewer";
    if (formData.description.trim().length > 255) errors.description = "Description must be 255 characters or fewer";
    set({ errors, error: null });
    return Object.keys(errors).length === 0;
  },

  resetForm: () => set({ formData: emptyFormData(), errors: {}, error: null }),

  setFormData: (permission) =>
    set({
      formData: {
        name: permission.name || "",
        description: permission.description || "",
      },
      errors: {},
      error: null,
    }),

  createPermission: async () => {
    try {
      const response = await api.post("permissions", normalize(get().formData));
      await get().fetchPermissions();
      get().resetForm();
      return response.data;
    } catch (error) {
      set({ error: error.response?.data?.message || "Failed to create permission" });
    }
  },

  editPermission: async (id) => {
    try {
      const response = await api.put(`permissions/${id}`, normalize(get().formData));
      await get().fetchPermissions();
      get().resetForm();
      return response.data;
    } catch (error) {
      set({ error: error.response?.data?.message || "Failed to update permission" });
    }
  },

  deletePermission: async (id) => {
    try {
      await api.delete(`permissions/${id}`);
      await get().fetchPermissions();
      return true;
    } catch (error) {
      set({ error: error.response?.data?.message || "Failed to delete permission" });
      return false;
    }
  },
}));
