import { create } from "zustand";
import api from "../api/axiosInstance.js";

const SUPPLIER_STATUSES = ["ACTIVE", "INACTIVE"];

function createEmptyFormData() {
  return {
    companyName: "",
    contactName: "",
    email: "",
    phone: "",
    taxNumber: "",
    address: "",
    status: "ACTIVE",
  };
}

function isBlank(value) {
  return value === undefined || value === null || String(value).trim() === "";
}

function trimOrNull(value) {
  return isBlank(value) ? null : String(value).trim();
}

function isPhoneNumber(value) {
  if (isBlank(value)) return true;

  const trimmedValue = String(value).trim();
  const digitsOnly = trimmedValue.replace(/\D/g, "");

  return (
    /^\+?[0-9\s().-]+$/.test(trimmedValue) &&
    digitsOnly.length >= 7 &&
    digitsOnly.length <= 15
  );
}

function normalizeSupplierPayload(formData) {
  return {
    companyName: formData.companyName.trim(),
    contactName: trimOrNull(formData.contactName),
    email: trimOrNull(formData.email),
    phone: trimOrNull(formData.phone),
    taxNumber: trimOrNull(formData.taxNumber),
    address: trimOrNull(formData.address),
    status: SUPPLIER_STATUSES.includes(formData.status)
      ? formData.status
      : "ACTIVE",
  };
}

export const useSupplierStore = create((set, get) => ({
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
    get().fetchSuppliers();
  },

  setPage: (page) => {
    set({ page });
    get().fetchSuppliers();
  },

  fetchSuppliers: async () => {
    try {
      const { search, page, limit } = get();

      set({ loading: true, error: null });

      const response = await api.get("suppliers", {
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
        error: error.response?.data?.message || "Failed to fetch suppliers",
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

    if (!formData.companyName.trim()) {
      errors.companyName = "Company name is required";
    }

    if (formData.companyName.trim().length > 150) {
      errors.companyName = "Company name must be 150 characters or fewer";
    }

    if (formData.contactName.trim().length > 100) {
      errors.contactName = "Contact name must be 100 characters or fewer";
    }

    if (!isBlank(formData.email)) {
      if (formData.email.trim().length > 150) {
        errors.email = "Email must be 150 characters or fewer";
      } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email.trim())) {
        errors.email = "Email must be valid";
      }
    }

    if (!isPhoneNumber(formData.phone)) {
      errors.phone = "Phone must be a valid phone number";
    } else if (formData.phone.trim().length > 30) {
      errors.phone = "Phone must be 30 characters or fewer";
    }

    if (formData.taxNumber.trim().length > 50) {
      errors.taxNumber = "Tax number must be 50 characters or fewer";
    }

    if (!SUPPLIER_STATUSES.includes(formData.status)) {
      errors.status = "Status is invalid";
    }

    set({ errors });
    return Object.keys(errors).length === 0;
  },

  resetForm: () =>
    set({
      formData: createEmptyFormData(),
      errors: {},
    }),

  setFormData: (supplier) =>
    set({
      formData: {
        companyName: supplier.companyName || "",
        contactName: supplier.contactName || "",
        email: supplier.email || "",
        phone: supplier.phone || "",
        taxNumber: supplier.taxNumber || "",
        address: supplier.address || "",
        status: supplier.status || "ACTIVE",
      },
      errors: {},
    }),

  createSupplier: async () => {
    try {
      const { formData, fetchSuppliers, resetForm } = get();

      const response = await api.post(
        "suppliers",
        normalizeSupplierPayload(formData),
      );

      await fetchSuppliers();
      resetForm();
      return response.data;
    } catch (error) {
      set({
        error: error.response?.data?.message || "Failed to create supplier",
      });
    }
  },

  editSupplier: async (id) => {
    try {
      const { formData, fetchSuppliers, resetForm } = get();

      const response = await api.put(
        `suppliers/${id}`,
        normalizeSupplierPayload(formData),
      );

      await fetchSuppliers();
      resetForm();
      return response.data;
    } catch (error) {
      set({
        error: error.response?.data?.message || "Failed to update supplier",
      });
    }
  },

  deleteSupplier: async (id) => {
    try {
      const { fetchSuppliers } = get();

      await api.delete(`suppliers/${id}`);
      await fetchSuppliers();

      return true;
    } catch (error) {
      set({
        error: error.response?.data?.message || "Failed to delete supplier",
      });

      return false;
    }
  },
}));
