import assert from "node:assert/strict";
import { describe, it, beforeEach, afterEach } from "node:test";
import { useInventoryStore } from "./useInventoryStore.js";
import api from "../api/axiosInstance.js";

const initialState = {
  data: [],
  loading: false,
  error: null,
  actionFormData: {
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
  },
  actionErrors: {},
  search: "",
  page: 1,
  limit: 10,
  total: 0,
  totalPages: 0,
};

describe("useInventoryStore", () => {
  beforeEach(() => {
    useInventoryStore.setState({ ...initialState });
    api.get = async () => ({ data: { data: [], pagination: {} } });
    api.post = async () => ({ data: { success: true } });
  });

  afterEach(() => {
    useInventoryStore.setState({ ...initialState });
  });

  it("should validate a missing product and warehouse for adjust action", () => {
    useInventoryStore.getState().setActionField("productId", "");
    useInventoryStore.getState().setActionField("warehouseId", "");
    useInventoryStore.getState().setActionField("quantityDelta", "0");
    useInventoryStore.getState().setActionField("transactionType", "INVALID");
    useInventoryStore.getState().setActionField("sourceType", "INVALID");

    const valid = useInventoryStore.getState().validateAction();

    assert.equal(valid, false);
    const errors = useInventoryStore.getState().actionErrors;
    assert.equal(errors.productId, "Product is required");
    assert.equal(errors.warehouseId, "Warehouse is required");
    assert.equal(errors.quantityDelta, "Quantity delta must be a non-zero whole number");
    assert.equal(errors.transactionType, "Transaction type is invalid");
    assert.equal(errors.sourceType, "Source type is invalid");
  });

  it("should validate transfer action rules and required fields", () => {
    useInventoryStore.getState().prepareActionForm({ productId: 5, warehouseId: 2 }, "TRANSFER");
    useInventoryStore.getState().setActionField("fromWarehouseId", "2");
    useInventoryStore.getState().setActionField("toWarehouseId", "2");
    useInventoryStore.getState().setActionField("quantity", "0");

    const valid = useInventoryStore.getState().validateAction();

    assert.equal(valid, false);
    const errors = useInventoryStore.getState().actionErrors;
    assert.equal(errors.toWarehouseId, "To warehouse must be different");
    assert.equal(errors.quantity, "Quantity must be a whole number greater than 0");
  });

  it("should reset the action form to default fields", () => {
    useInventoryStore.getState().setActionField("productId", "10");
    useInventoryStore.getState().resetActionForm();

    const state = useInventoryStore.getState();
    assert.equal(state.actionFormData.productId, "");
    assert.deepEqual(state.actionErrors, {});
  });

  it("should submit an inventory action and refresh inventory", async () => {
    let fetchCalled = false;
    api.get = async () => {
      fetchCalled = true;
      return { data: { data: [], pagination: {} } };
    };
    api.post = async (path, payload) => {
      assert.equal(path, "inventory/adjust");
      assert.deepEqual(payload, {
        productId: 1,
        batchId: null,
        notes: null,
        warehouseId: 2,
        quantityDelta: 5,
        transactionType: "ADJUSTMENT",
        sourceType: "MANUAL",
        sourceId: null,
      });
      return { data: { success: true } };
    };

    useInventoryStore.getState().setActionField("productId", "1");
    useInventoryStore.getState().setActionField("warehouseId", "2");
    useInventoryStore.getState().setActionField("quantityDelta", "5");

    const response = await useInventoryStore.getState().submitInventoryAction();

    assert.equal(response.success, true);
    assert.equal(fetchCalled, true);
  });
});
