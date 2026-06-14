import { create } from "zustand";
import api from "../api/axiosInstance.js";

const STATUSES = ["active", "inactive"];

function emptyFormData() {
  return {
    name: "",
    email: "",
    password: "",
    status: "active",
    roleId: "",
  };
}

function normalize(formData, includePassword = true) {
  return {
    name: formData.name.trim(),
    email: formData.email.trim(),
    status: formData.status,
    roleId: formData.roleId ? Number(formData.roleId) : "",
    ...(includePassword ? { password: formData.password } : {}),
  };
}

export const useAccessUserStore = create((set, get) => ({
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
    get().fetchUsers();
  },

  setPage: (page) => {
    set({ page });
    get().fetchUsers();
  },

  fetchUsers: async () => {
    try {
      const { search, page, limit } = get();
      const response = await api.get("users", { params: { search, page, limit } });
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
      set({ data: [], error: error.response?.data?.message || "Failed to fetch users" });
    }
  },

  setField: (name, value) =>
    set((state) => ({
      formData: { ...state.formData, [name]: value },
      errors: { ...state.errors, [name]: "" },
      error: null,
    })),

  validate: ({ isEditing = false } = {}) => {
    const { formData } = get();
    const errors = {};
    if (!formData.name.trim()) errors.name = "Name is required";
    if (formData.name.trim().length > 120) errors.name = "Name must be 120 characters or fewer";
    if (!formData.email.trim()) {
      errors.email = "Email is required";
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email.trim())) {
      errors.email = "Email must be valid";
    }
    if (!isEditing && formData.password.length < 6) errors.password = "Password must be at least 6 characters";
    if (!STATUSES.includes(formData.status)) errors.status = "Status is invalid";
    set({ errors, error: null });
    return Object.keys(errors).length === 0;
  },

  resetForm: () => set({ formData: emptyFormData(), errors: {}, error: null }),

  setFormData: (user) =>
    set({
      formData: {
        name: user.name || "",
        email: user.email || "",
        password: "",
        status: user.status || "active",
        roleId: user.roles?.[0]?.id || "",
      },
      errors: {},
      error: null,
    }),

  createUser: async () => {
    try {
      const response = await api.post("users", normalize(get().formData));
      await get().fetchUsers();
      get().resetForm();
      return response.data;
    } catch (error) {
      set({ error: error.response?.data?.message || "Failed to create user" });
    }
  },

  editUser: async (id) => {
    try {
      const response = await api.put(`users/${id}`, normalize(get().formData, false));
      await get().fetchUsers();
      get().resetForm();
      return response.data;
    } catch (error) {
      set({ error: error.response?.data?.message || "Failed to update user" });
    }
  },

  deleteUser: async (id) => {
    try {
      await api.delete(`users/${id}`);
      await get().fetchUsers();
      return true;
    } catch (error) {
      set({ error: error.response?.data?.message || "Failed to delete user" });
      return false;
    }
  },
}));
