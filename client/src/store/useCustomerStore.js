import { create } from "zustand";
import api from "../api/axiosInstance.js";

const CUSTOMER_STATUSES = ["ACTIVE", "INACTIVE"];

function createEmptyFormData() {
  return {
    firstName: "",
    lastName: "",
    email: "",
    phone: "",
    taxNumber: "",
    shippingAddress: "",
    billingAddress: "",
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

function normalizeCustomerPayload(formData) {
  return {
    firstName: formData.firstName.trim(),
    lastName: formData.lastName.trim(),
    email: trimOrNull(formData.email),
    phone: trimOrNull(formData.phone),
    taxNumber: trimOrNull(formData.taxNumber),
    shippingAddress: trimOrNull(formData.shippingAddress),
    billingAddress: trimOrNull(formData.billingAddress),
    status: CUSTOMER_STATUSES.includes(formData.status)
      ? formData.status
      : "ACTIVE",
  };
}

export const useCustomerStore = create((set, get) => ({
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
    get().fetchCustomers();
  },

  setPage: (page) => {
    set({ page });
    get().fetchCustomers();
  },

  fetchCustomers: async () => {
    try {
      const { search, page, limit } = get();

      set({ loading: true, error: null });

      const response = await api.get("customers", {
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
        error: error.response?.data?.message || "Failed to fetch customers",
        loading: false,
      });
    }
  },

  fetchcustomers: () => get().fetchCustomers(),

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

    if (!formData.firstName.trim()) {
      errors.firstName = "First name is required";
    }

    if (formData.firstName.trim().length > 80) {
      errors.firstName = "First name must be 80 characters or fewer";
    }

    if (!formData.lastName.trim()) {
      errors.lastName = "Last name is required";
    }

    if (formData.lastName.trim().length > 80) {
      errors.lastName = "Last name must be 80 characters or fewer";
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

    if (!CUSTOMER_STATUSES.includes(formData.status)) {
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

  setFormData: (customer) =>
    set({
      formData: {
        firstName: customer.firstName || "",
        lastName: customer.lastName || "",
        email: customer.email || "",
        phone: customer.phone || "",
        taxNumber: customer.taxNumber || "",
        shippingAddress: customer.shippingAddress || "",
        billingAddress: customer.billingAddress || "",
        status: customer.status || "ACTIVE",
      },
      errors: {},
    }),

  createCustomer: async () => {
    try {
      const { formData, fetchCustomers, resetForm } = get();

      const response = await api.post(
        "customers",
        normalizeCustomerPayload(formData),
      );

      await fetchCustomers();
      resetForm();
      return response.data;
    } catch (error) {
      set({
        error: error.response?.data?.message || "Failed to create customer",
      });
    }
  },

  editCustomer: async (id) => {
    try {
      const { formData, fetchCustomers, resetForm } = get();

      const response = await api.put(
        `customers/${id}`,
        normalizeCustomerPayload(formData),
      );

      await fetchCustomers();
      resetForm();

      return response.data;
    } catch (error) {
      set({
        error: error.response?.data?.message || "Failed to update customer",
      });
    }
  },

  deleteCustomer: async (id) => {
    try {
      const { fetchCustomers } = get();

      await api.delete(`customers/${id}`);

      await fetchCustomers();

      return true;
    } catch (error) {
      set({
        error: error.response?.data?.message || "Failed to delete customer",
      });

      return false;
    }
  },
}));
