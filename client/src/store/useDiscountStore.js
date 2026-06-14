import { create } from "zustand";
import api from "../api/axiosInstance.js";

const DISCOUNT_SCOPES = ["INVOICE", "LINE_ITEM"];
const DISCOUNT_TYPES = ["PERCENTAGE", "FLAT"];

function createEmptyFormData() {
  return {
    code: "",
    name: "",
    discountScope: "INVOICE",
    discountType: "PERCENTAGE",
    discountValue: 0,
    minInvoiceAmount: 0,
    maxDiscountAmount: "",
    validFrom: "",
    validTo: "",
    isActive: true,
  };
}

function isBlank(value) {
  return value === undefined || value === null || String(value).trim() === "";
}

function isPositiveNumber(value) {
  return (
    !isBlank(value) && Number.isFinite(Number(value)) && Number(value) >= 0
  );
}

function toNumber(value, fallback = 0) {
  return isBlank(value) ? fallback : Number(value);
}

function toOptionalNumber(value) {
  return isBlank(value) ? null : Number(value);
}

function toDateInputValue(value) {
  if (!value) return "";

  const date = new Date(value);
  if (Number.isNaN(date.getTime())) {
    return "";
  }

  const localDate = new Date(date.getTime() - date.getTimezoneOffset() * 60000);
  return localDate.toISOString().slice(0, 10);
}

function toDayBoundaryIso(value, boundary) {
  if (!value) return "";

  const dateOnly = String(value).slice(0, 10);
  const time = boundary === "end" ? "23:59:59.000Z" : "00:00:00.000Z";
  return `${dateOnly}T${time}`;
}

function normalizeDiscountPayload(formData) {
  return {
    code: formData.code.trim().replace(/[^a-zA-Z0-9]/g, "").toUpperCase(),
    name: formData.name.trim(),
    discountScope: formData.discountScope,
    discountType: formData.discountType,
    discountValue: toNumber(formData.discountValue),
    minInvoiceAmount: toNumber(formData.minInvoiceAmount),
    maxDiscountAmount: toOptionalNumber(formData.maxDiscountAmount),
    validFrom: toDayBoundaryIso(formData.validFrom, "start"),
    validTo: toDayBoundaryIso(formData.validTo, "end"),
    isActive: Boolean(formData.isActive),
  };
}

export const useDiscountStore = create((set, get) => ({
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
    get().fetchDiscounts();
  },

  setPage: (page) => {
    set({ page });
    get().fetchDiscounts();
  },

  fetchDiscounts: async () => {
    try {
      const { search, page, limit } = get();

      set({ loading: true, error: null });

      const response = await api.get("discounts", {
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
        error: error.response?.data?.message || "Failed to fetch discounts",
        loading: false,
      });
    }
  },

  setField: (name, value) =>
    set((state) => ({
      formData: {
        ...state.formData,
        [name]: name === "isActive" ? value === true || value === "true" : value,
      },
      errors: {
        ...state.errors,
        [name]: "",
      },
    })),

  validate: () => {
    const { formData } = get();
    const errors = {};

    const normalizedCode = formData.code.trim();

    if (!normalizedCode) {
      errors.code = "Code is required";
    }

    if (normalizedCode.length > 50) {
      errors.code = "Code must be 50 characters or fewer";
    }

    if (normalizedCode && !/^[A-Z0-9]+$/.test(normalizedCode)) {
      errors.code = "Code must contain only uppercase letters and numbers";
    }

    if (!formData.name.trim()) {
      errors.name = "Name is required";
    }

    if (formData.name.trim().length > 120) {
      errors.name = "Name must be 120 characters or fewer";
    }

    if (!DISCOUNT_SCOPES.includes(formData.discountScope)) {
      errors.discountScope = "Discount scope is invalid";
    }

    if (!DISCOUNT_TYPES.includes(formData.discountType)) {
      errors.discountType = "Discount type is invalid";
    }

    if (!isPositiveNumber(formData.discountValue)) {
      errors.discountValue = "Discount value is required and must be 0 or more";
    }

    if (
      formData.discountType === "PERCENTAGE" &&
      Number(formData.discountValue) > 100
    ) {
      errors.discountValue = "Percentage discount cannot be more than 100";
    }

    if (!isPositiveNumber(formData.minInvoiceAmount)) {
      errors.minInvoiceAmount = "Minimum invoice amount must be 0 or more";
    }

    if (
      !isBlank(formData.maxDiscountAmount) &&
      !isPositiveNumber(formData.maxDiscountAmount)
    ) {
      errors.maxDiscountAmount = "Maximum discount amount must be 0 or more";
    }

    if (!formData.validFrom) {
      errors.validFrom = "Valid from date is required";
    }

    if (!formData.validTo) {
      errors.validTo = "Valid to date is required";
    }

    if (
      formData.validFrom &&
      formData.validTo &&
      new Date(formData.validFrom) >= new Date(formData.validTo)
    ) {
      errors.validTo = "Valid to must be a future date of valid from";
    }

    set({ errors });

    return Object.keys(errors).length === 0;
  },

  resetForm: () =>
    set({
      formData: createEmptyFormData(),
      errors: {},
    }),

  setFormData: (discount) =>
    set({
      formData: {
        code: discount.code || "",
        name: discount.name || "",
        discountScope: discount.discountScope || "INVOICE",
        discountType: discount.discountType || "PERCENTAGE",
        discountValue: discount.discountValue ?? 0,
        minInvoiceAmount: discount.minInvoiceAmount ?? 0,
        maxDiscountAmount: discount.maxDiscountAmount ?? "",
        validFrom: toDateInputValue(discount.validFrom),
        validTo: toDateInputValue(discount.validTo),
        isActive: discount.isActive ?? true,
      },
      errors: {},
    }),

  createDiscount: async () => {
    try {
      const { formData, fetchDiscounts, resetForm } = get();

      const response = await api.post(
        "discounts",
        normalizeDiscountPayload(formData),
      );

      await fetchDiscounts();
      resetForm();
      return response.data;
    } catch (error) {
      set({
        error: error.response?.data?.message || "Failed to create discount",
      });
    }
  },

  editDiscount: async (id) => {
    try {
      const { formData, fetchDiscounts, resetForm } = get();

      const response = await api.put(
        `discounts/${id}`,
        normalizeDiscountPayload(formData),
      );

      await fetchDiscounts();
      resetForm();

      return response.data;
    } catch (error) {
      set({
        error: error.response?.data?.message || "Failed to update discount",
      });
    }
  },

  deleteDiscount: async (id) => {
    try {
      await api.delete(`discounts/${id}`);
      await get().fetchDiscounts();
      return true;
    } catch (error) {
      set({
        error: error.response?.data?.message || "Failed to delete discount",
      });

      return false;
    }
  },

  fetchProducts: () => get().fetchDiscounts(),
  createProduct: () => get().createDiscount(),
  editProduct: (id) => get().editDiscount(id),
  deleteProduct: (id) => get().deleteDiscount(id),
}));
