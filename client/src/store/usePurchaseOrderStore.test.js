import assert from "node:assert/strict";
import { describe, it, beforeEach } from "node:test";
import { usePurchaseOrderStore } from "./usePurchaseOrderStore.js";
import api from "../api/axiosInstance.js";

describe("usePurchaseOrderStore", () => {
  beforeEach(() => {
    usePurchaseOrderStore.setState({
      data: [],
      detail: null,
      loading: false,
      error: null,
      formData: {
        supplierId: "",
        orderNumber: "",
        orderDate: new Date().toISOString().slice(0, 10),
        expectedDate: "",
        status: "DRAFT",
        items: [{ productId: "", quantityOrdered: "1", unitCost: "" }],
      },
      errors: {},
      addItemData: { productId: "", quantityOrdered: "1", unitCost: "" },
      addItemErrors: {},
      receiveData: { warehouseId: "", items: [] },
      receiveErrors: {},
      search: "",
      page: 1,
      limit: 10,
      total: 0,
      totalPages: 0,
    });

    api.get = async () => ({ data: { data: [], pagination: {} } });
    api.post = async () => ({ data: { success: true } });
    api.put = async () => ({ data: { success: true } });
    api.delete = async () => ({ data: { success: true } });
  });

  it("should reject a purchase order with missing supplier and invalid item", () => {
    const valid = usePurchaseOrderStore.getState().validate();
    assert.equal(valid, false);

    const errors = usePurchaseOrderStore.getState().errors;
    assert.equal(errors.supplierId, "Supplier is required");
    assert.equal(errors["items.0.productId"], "Product is required");
  });

  it("should set purchase order fields and clear errors", () => {
    usePurchaseOrderStore.getState().setField("supplierId", "3");
    usePurchaseOrderStore.getState().setField("orderNumber", "PO-1");

    const state = usePurchaseOrderStore.getState();
    assert.equal(state.formData.supplierId, "3");
    assert.equal(state.formData.orderNumber, "PO-1");
    assert.equal(state.errors.supplierId, "");
  });

  it("should add and remove purchase order items", () => {
    usePurchaseOrderStore.getState().addFormItem();
    assert.equal(usePurchaseOrderStore.getState().formData.items.length, 2);

    usePurchaseOrderStore.getState().removeFormItem(0);
    assert.equal(usePurchaseOrderStore.getState().formData.items.length, 1);
  });

  it("should validate item details and return item-specific errors", () => {
    usePurchaseOrderStore.getState().setField("supplierId", "4");
    usePurchaseOrderStore.getState().setItemField(0, "productId", "0");
    usePurchaseOrderStore.getState().setItemField(0, "quantityOrdered", "0");
    usePurchaseOrderStore.getState().setItemField(0, "unitCost", "0");

    const valid = usePurchaseOrderStore.getState().validate();
    assert.equal(valid, false);
    const errors = usePurchaseOrderStore.getState().errors;
    assert.equal(errors["items.0.productId"], "Product is required");
    assert.equal(errors["items.0.quantityOrdered"], "Quantity must be greater than 0");
    assert.equal(errors["items.0.unitCost"], "Unit cost must be greater than 0");
  });

  it("should populate purchase order form data from an existing order", () => {
    usePurchaseOrderStore.getState().setFormData({
      supplierId: 6,
      orderNumber: "PO-123",
      orderDate: "2026-06-14T00:00:00.000Z",
      expectedDate: "2026-06-20",
      status: "ORDERED",
    });

    const formData = usePurchaseOrderStore.getState().formData;
    assert.equal(formData.supplierId, 6);
    assert.equal(formData.orderNumber, "PO-123");
    assert.equal(formData.orderDate, "2026-06-14");
    assert.equal(formData.expectedDate, "2026-06-20");
    assert.equal(formData.status, "ORDERED");
  });

  it("should validate receive form and report receive errors", () => {
    usePurchaseOrderStore.getState().setReceiveFormData({
      items: [{ id: 1, productId: 2, quantityOrdered: 5, quantityReceived: 3 }],
    });

    usePurchaseOrderStore.getState().setReceiveField("warehouseId", "");
    usePurchaseOrderStore.getState().setReceiveItemField(0, "quantity", "0");

    const valid = usePurchaseOrderStore.getState().validateReceive();
    assert.equal(valid, false);
    const errors = usePurchaseOrderStore.getState().receiveErrors;
    assert.equal(errors.warehouseId, "Warehouse is required");
    assert.equal(errors.items, "Enter a quantity for at least one item");
  });

  it("should create a purchase order and refresh the list", async () => {
    let fetchCalled = false;
    api.get = async () => {
      fetchCalled = true;
      return { data: { data: [], pagination: {} } };
    };

    usePurchaseOrderStore.getState().setField("supplierId", "5");
    usePurchaseOrderStore.getState().setItemField(0, "productId", "2");
    usePurchaseOrderStore.getState().setItemField(0, "quantityOrdered", "1");
    usePurchaseOrderStore.getState().setItemField(0, "unitCost", "10");

    const response = await usePurchaseOrderStore.getState().createPurchaseOrder();
    assert.deepEqual(response, { success: true });
    assert.equal(fetchCalled, true);
  });

  it("should delete a purchase order and refresh the list", async () => {
    let fetchCalled = false;
    api.get = async () => {
      fetchCalled = true;
      return { data: { data: [], pagination: {} } };
    };

    const result = await usePurchaseOrderStore.getState().deletePurchaseOrder(22);
    assert.equal(result, true);
    assert.equal(fetchCalled, true);
  });
});
