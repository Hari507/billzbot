import { create } from "zustand";
import api from "../api/axiosInstance.js";

const ACTION_TYPES = [
  "ADJUST",
  "RECEIVE",
  "RESERVE",
  "RELEASE",
  "CONSUME",
  "TRANSFER",
];
const TRANSACTION_TYPES = [
  "ADJUSTMENT",
  "RETURN",
  "PO_RECEIPT",
  "SO_SHIPMENT",
  "TRANSFER_IN",
  "TRANSFER_OUT",
];
const SOURCE_TYPES = [
  "MANUAL",
  "PURCHASE_ORDER",
  "SALES_ORDER",
  "INVOICE",
  "TRANSFER",
];

function createEmptyActionFormData() {
  return {
    actionType: "ADJUST",
    productId: "",
    warehouseId: "",
    fromWarehouseId: "",
    toWarehouseId: "",
    batchId: "",
    quantityDelta: "",
    quantity: "1",
    transactionType: "ADJUSTMENT",
    sourceType: "MANUAL",
    sourceId: "",
    notes: "",
  };
}

function isBlank(value) {
  return value === undefined || value === null || String(value).trim() === "";
}

function toOptionalInteger(value) {
  return isBlank(value) ? null : Number(value);
}

function toInteger(value) {
  return Number(value);
}

function isPositiveInteger(value) {
  return Number.isInteger(Number(value)) && Number(value) > 0;
}

function normalizeActionPayload(formData) {
  const base = {
    productId: toInteger(formData.productId),
    batchId: toOptionalInteger(formData.batchId),
    notes: isBlank(formData.notes) ? null : formData.notes.trim(),
  };

  if (formData.actionType === "TRANSFER") {
    return {
      ...base,
      fromWarehouseId: toInteger(formData.fromWarehouseId),
      toWarehouseId: toInteger(formData.toWarehouseId),
      quantity: toInteger(formData.quantity),
    };
  }

  if (formData.actionType === "ADJUST") {
    return {
      ...base,
      warehouseId: toInteger(formData.warehouseId),
      quantityDelta: toInteger(formData.quantityDelta),
      transactionType: formData.transactionType,
      sourceType: formData.sourceType,
      sourceId: toOptionalInteger(formData.sourceId),
    };
  }

  return {
    ...base,
    warehouseId: toInteger(formData.warehouseId),
    quantity: toInteger(formData.quantity),
    sourceId: toOptionalInteger(formData.sourceId),
  };
}

export const useInventoryStore = create((set, get) => ({
  data: [],
  loading: false,
  error: null,
  actionFormData: createEmptyActionFormData(),
  actionErrors: {},

  search: "",
  page: 1,
  limit: 10,
  total: 0,
  totalPages: 0,

  setSearch: (search) => {
    set({ search, page: 1 });
    get().fetchInventory();
  },

  setPage: (page) => {
    set({ page });
    get().fetchInventory();
  },

  fetchInventory: async () => {
    try {
      const { search, page, limit } = get();
      set({ loading: true, error: null });

      const response = await api.get("inventory", {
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
        error: error.response?.data?.message || "Failed to fetch inventory",
        loading: false,
      });
    }
  },

  setActionField: (name, value) =>
    set((state) => ({
      actionFormData: {
        ...state.actionFormData,
        [name]: value,
      },
      actionErrors: {
        ...state.actionErrors,
        [name]: "",
      },
    })),

  validateAction: () => {
    const { actionFormData } = get();
    const errors = {};

    if (!ACTION_TYPES.includes(actionFormData.actionType)) {
      errors.actionType = "Action is invalid";
    }

    if (!isPositiveInteger(actionFormData.productId)) {
      errors.productId = "Product is required";
    }

    if (actionFormData.actionType === "TRANSFER") {
      if (!isPositiveInteger(actionFormData.fromWarehouseId)) {
        errors.fromWarehouseId = "From warehouse is required";
      }

      if (!isPositiveInteger(actionFormData.toWarehouseId)) {
        errors.toWarehouseId = "To warehouse is required";
      }

      if (
        actionFormData.fromWarehouseId &&
        actionFormData.fromWarehouseId === actionFormData.toWarehouseId
      ) {
        errors.toWarehouseId = "To warehouse must be different";
      }
    } else if (!isPositiveInteger(actionFormData.warehouseId)) {
      errors.warehouseId = "Warehouse is required";
    }

    if (
      !isBlank(actionFormData.batchId) &&
      !isPositiveInteger(actionFormData.batchId)
    ) {
      errors.batchId = "Batch is invalid";
    }

    if (actionFormData.actionType === "ADJUST") {
      const delta = Number(actionFormData.quantityDelta);
      if (!Number.isInteger(delta) || delta === 0) {
        errors.quantityDelta = "Quantity delta must be a non-zero whole number";
      }

      if (!TRANSACTION_TYPES.includes(actionFormData.transactionType)) {
        errors.transactionType = "Transaction type is invalid";
      }

      if (!SOURCE_TYPES.includes(actionFormData.sourceType)) {
        errors.sourceType = "Source type is invalid";
      }
    } else if (!isPositiveInteger(actionFormData.quantity)) {
      errors.quantity = "Quantity must be a whole number greater than 0";
    }

    if (
      !isBlank(actionFormData.sourceId) &&
      !isPositiveInteger(actionFormData.sourceId)
    ) {
      errors.sourceId = "Source id must be a positive whole number";
    }

    set({ actionErrors: errors });
    return Object.keys(errors).length === 0;
  },

  resetActionForm: () =>
    set({
      actionFormData: createEmptyActionFormData(),
      actionErrors: {},
    }),

  prepareActionForm: (row, actionType) =>
    set({
      actionFormData: {
        ...createEmptyActionFormData(),
        actionType,
        productId: row.productId ? String(row.productId) : "",
        warehouseId: row.warehouseId ? String(row.warehouseId) : "",
        fromWarehouseId: row.warehouseId ? String(row.warehouseId) : "",
        batchId: row.batchId ? String(row.batchId) : "",
        quantity:
          ["RELEASE", "CONSUME"].includes(actionType) && row.reservedQuantity
            ? String(row.reservedQuantity)
            : "",
        notes:
          actionType === "RELEASE"
            ? `Release reserved stock for inventory #${row.id}`
            : actionType === "CONSUME"
              ? `Consume reserved stock for inventory #${row.id}`
              : "",
      },
      actionErrors: {},
      error: null,
    }),

  submitInventoryAction: async () => {
    try {
      const { actionFormData, fetchInventory, resetActionForm } = get();
      const pathByAction = {
        ADJUST: "inventory/adjust",
        RECEIVE: "inventory/receive",
        RESERVE: "inventory/reserve",
        RELEASE: "inventory/release",
        CONSUME: "inventory/consume",
        TRANSFER: "inventory/transfer",
      };

      const response = await api.post(
        pathByAction[actionFormData.actionType],
        normalizeActionPayload(actionFormData),
      );

      await fetchInventory();
      resetActionForm();
      return response.data;
    } catch (error) {
      set({
        error:
          error.response?.data?.message || "Failed to submit inventory action",
      });
    }
  },
}));
