import { create } from "zustand";
import api from "../api/axiosInstance.js";
import { generateBarcode, generateSku } from "../lib/utils.js";

function createEmptyFormData() {
  return {
    categoryId: "",
    brandId: "",
    unitId: "",
    sku: generateSku(),
    barcode: generateBarcode(),
    name: "",
    description: "",
    costPrice: "0.00",
    mrp: "0.00",
    sellingPrice: "0.00",
    taxRate: "0.00",
    reorderLevel: 10,
    isSerialized: false,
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

function isOptionalPositiveInteger(value) {
  return (
    isBlank(value) || (Number.isInteger(Number(value)) && Number(value) > 0)
  );
}

function toOptionalInteger(value) {
  return isBlank(value) ? null : Number(value);
}

function toNumber(value, fallback = 0) {
  return isBlank(value) ? fallback : Number(value);
}

function normalizeProductPayload(formData) {
  return {
    categoryId: toOptionalInteger(formData.categoryId),
    brandId: toOptionalInteger(formData.brandId),
    unitId: toOptionalInteger(formData.unitId),
    sku: formData.sku.trim(),
    barcode: formData.barcode.trim() || null,
    name: formData.name.trim(),
    description: formData.description.trim() || null,
    costPrice: toNumber(formData.costPrice),
    mrp: toNumber(formData.mrp),
    sellingPrice: toNumber(formData.sellingPrice),
    taxRate: toNumber(formData.taxRate),
    reorderLevel: toNumber(formData.reorderLevel, 10),
    isSerialized: Boolean(formData.isSerialized),
    isBatched: false,
    isActive: Boolean(formData.isActive),
  };
}

export const useProductStore = create((set, get) => ({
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
    get().fetchProducts();
  },

  setPage: (page) => {
    set({ page });
    get().fetchProducts();
  },

  fetchProducts: async () => {
    try {
      const { search, page, limit } = get();

      set({ loading: true, error: null });

      const response = await api.get("products", {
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
        error: error.response?.data?.message || "Failed to fetch products",
        loading: false,
      });
    }
  },

  setField: (name, value) =>
    set((state) => ({
      formData: {
        ...state.formData,
        [name]: ["isSerialized", "isActive"].includes(name)
          ? value === true || value === "true"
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

    if (!isOptionalPositiveInteger(formData.categoryId)) {
      errors.categoryId = "Category must be a valid id";
    }

    if (!isOptionalPositiveInteger(formData.brandId)) {
      errors.brandId = "Brand must be a valid id";
    }

    if (!isOptionalPositiveInteger(formData.unitId)) {
      errors.unitId = "Unit must be a valid id";
    }

    if (!formData.sku.trim()) {
      errors.sku = "SKU is required";
    }

    if (formData.sku.trim().length > 60) {
      errors.sku = "SKU must be 60 characters or fewer";
    }

    if (formData.barcode.trim().length > 120) {
      errors.barcode = "Barcode must be 120 characters or fewer";
    }

    if (!formData.name.trim()) {
      errors.name = "Name is required";
    }

    if (formData.name.trim().length > 160) {
      errors.name = "Name must be 160 characters or fewer";
    }

    if (!isPositiveNumber(formData.costPrice)) {
      errors.costPrice = "Cost price is required and must be 0 or more";
    }

    if (!isPositiveNumber(formData.mrp)) {
      errors.mrp = "MRP is required and must be 0 or more";
    }

    if (!isPositiveNumber(formData.sellingPrice)) {
      errors.sellingPrice = "Selling price is required and must be 0 or more";
    }

    if (!isPositiveNumber(formData.taxRate)) {
      errors.taxRate = "Tax rate must be 0 or more";
    }

    if (
      isBlank(formData.reorderLevel) ||
      !Number.isInteger(Number(formData.reorderLevel)) ||
      Number(formData.reorderLevel) < 0
    ) {
      errors.reorderLevel = "Reorder level must be a whole number 0 or more";
    }

    set({ errors });

    return Object.keys(errors).length === 0;
  },

  resetForm: () =>
    set({
      formData: createEmptyFormData(),
      errors: {},
    }),
  setFormData: (product) =>
    set({
      formData: {
        categoryId: product.categoryId || "",
        brandId: product.brandId || "",
        unitId: product.unitId || "",
        sku: product.sku || "",
        barcode: product.barcode || "",
        name: product.name || "",
        description: product.description || "",
        costPrice: product.costPrice ?? "",
        mrp: product.mrp ?? "",
        sellingPrice: product.sellingPrice ?? "",
        taxRate: product.taxRate ?? "0",
        reorderLevel: product.reorderLevel ?? "10",
        isSerialized: product.isSerialized ?? false,
        isActive: product.isActive ?? true,
      },
      errors: {},
    }),

  createProduct: async () => {
    try {
      const { formData, fetchProducts, resetForm } = get();

      const response = await api.post(
        "products",
        normalizeProductPayload(formData),
      );

      await fetchProducts();
      resetForm();
      return response.data;
    } catch (error) {
      set({
        error: error.response?.data?.message || "Failed to create product",
      });
    }
  },

  editProduct: async (id) => {
    try {
      const { formData, fetchProducts, resetForm } = get();

      const response = await api.put(
        `products/${id}`,
        normalizeProductPayload(formData),
      );

      await fetchProducts();
      resetForm();

      return response.data;
    } catch (error) {
      set({
        error: error.response?.data?.message || "Failed to update product",
      });
    }
  },

  deleteProduct: async (id) => {
    try {
      const { fetchProducts } = get();

      await api.delete(`products/${id}`);

      await fetchProducts();

      return true;
    } catch (error) {
      set({
        error: error.response?.data?.message || "Failed to delete product",
      });

      return false;
    }
  },
}));
