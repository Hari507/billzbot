import { create } from "zustand";
import api from "../api/axiosInstance.js";

function emptyFormData() {
  return { name: "", description: "", permissionIds: [] };
}

function normalize(formData) {
  return {
    name: formData.name.trim(),
    description: formData.description.trim() || null,
    permissionIds: formData.permissionIds.map(Number),
  };
}

export const useRoleStore = create((set, get) => ({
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
    get().fetchRoles();
  },

  setPage: (page) => {
    set({ page });
    get().fetchRoles();
  },

  fetchRoles: async () => {
    try {
      const { search, page, limit } = get();
      const response = await api.get("roles", { params: { search, page, limit } });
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
      set({ data: [], error: error.response?.data?.message || "Failed to fetch roles" });
    }
  },

  fetchRoleOptions: async () => {
    const response = await api.get("roles", { params: { page: 1, limit: 1000 } });
    return response.data?.data || [];
  },

  setField: (name, value) =>
    set((state) => ({
      formData: { ...state.formData, [name]: value },
      errors: { ...state.errors, [name]: "" },
      error: null,
    })),

  togglePermission: (permissionId) =>
    set((state) => {
      const id = Number(permissionId);
      const permissionIds = state.formData.permissionIds.includes(id)
        ? state.formData.permissionIds.filter((entry) => entry !== id)
        : [...state.formData.permissionIds, id];
      return { formData: { ...state.formData, permissionIds }, error: null };
    }),

  validate: () => {
    const { formData } = get();
    const errors = {};
    if (!formData.name.trim()) errors.name = "Role name is required";
    if (formData.name.trim().length > 120) errors.name = "Name must be 120 characters or fewer";
    if (formData.description.trim().length > 255) errors.description = "Description must be 255 characters or fewer";
    set({ errors, error: null });
    return Object.keys(errors).length === 0;
  },

  resetForm: () => set({ formData: emptyFormData(), errors: {}, error: null }),

  setFormData: (role) =>
    set({
      formData: {
        name: role.name || "",
        description: role.description || "",
        permissionIds: (role.permissions || []).map((permission) => Number(permission.id)),
      },
      errors: {},
      error: null,
    }),

  createRole: async () => {
    try {
      const response = await api.post("roles", normalize(get().formData));
      await get().fetchRoles();
      get().resetForm();
      return response.data;
    } catch (error) {
      set({ error: error.response?.data?.message || "Failed to create role" });
    }
  },

  editRole: async (id) => {
    try {
      const response = await api.put(`roles/${id}`, normalize(get().formData));
      await get().fetchRoles();
      get().resetForm();
      return response.data;
    } catch (error) {
      set({ error: error.response?.data?.message || "Failed to update role" });
    }
  },

  deleteRole: async (id) => {
    try {
      await api.delete(`roles/${id}`);
      await get().fetchRoles();
      return true;
    } catch (error) {
      set({ error: error.response?.data?.message || "Failed to delete role" });
      return false;
    }
  },
}));
