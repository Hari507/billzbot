import assert from "node:assert/strict";
import { describe, it, beforeEach } from "node:test";
import { useSalesOrderStore } from "./useSalesOrderStore.js";
import api from "../api/axiosInstance.js";

describe("useSalesOrderStore", () => {
  beforeEach(() => {
    useSalesOrderStore.setState({
      data: [],
      detail: null,
      error: null,
      loading: false,
      formData: {
        customerId: "",
        orderNumber: "",
        orderDate: new Date().toISOString().slice(0, 10),
        status: "DRAFT",
        items: [{ productId: "", quantityOrdered: "1", unitPrice: "" }],
      },
      errors: {},
      addItemData: { productId: "", quantityOrdered: "1", unitPrice: "" },
      addItemErrors: {},
      reserveData: { warehouseId: "", items: [] },
      reserveErrors: {},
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

  it("should reject a sales order with missing customer and invalid item", () => {
    const valid = useSalesOrderStore.getState().validate();
    assert.equal(valid, false);
    const errors = useSalesOrderStore.getState().errors;
    assert.equal(errors.customerId, "Customer is required");
    assert.equal(errors["items.0.productId"], "Product is required");
  });

  it("should set order fields and clear field errors", () => {
    useSalesOrderStore.getState().setField("customerId", "12");
    useSalesOrderStore.getState().setField("orderNumber", "SO-1");

    const state = useSalesOrderStore.getState();
    assert.equal(state.formData.customerId, "12");
    assert.equal(state.formData.orderNumber, "SO-1");
    assert.equal(state.errors.customerId, "");
  });

  it("should add and remove sales order items", () => {
    useSalesOrderStore.getState().addFormItem();
    assert.equal(useSalesOrderStore.getState().formData.items.length, 2);

    useSalesOrderStore.getState().removeFormItem(0);
    assert.equal(useSalesOrderStore.getState().formData.items.length, 1);
  });

  it("should validate item requirements and item-specific errors", () => {
    useSalesOrderStore.getState().setField("customerId", "5");
    useSalesOrderStore.getState().setItemField(0, "productId", "0");
    useSalesOrderStore.getState().setItemField(0, "quantityOrdered", "0");
    useSalesOrderStore.getState().setItemField(0, "unitPrice", "0");

    const valid = useSalesOrderStore.getState().validate();
    assert.equal(valid, false);
    const errors = useSalesOrderStore.getState().errors;
    assert.equal(errors["items.0.productId"], "Product is required");
    assert.equal(errors["items.0.quantityOrdered"], "Quantity must be greater than 0");
    assert.equal(errors["items.0.unitPrice"], "Unit price must be greater than 0");
  });

  it("should set form data from an existing order", () => {
    useSalesOrderStore.getState().setFormData({
      customerId: 7,
      orderNumber: "SO-123",
      orderDate: "2026-06-14T00:00:00.000Z",
      status: "CONFIRMED",
    });

    const formData = useSalesOrderStore.getState().formData;
    assert.equal(formData.customerId, 7);
    assert.equal(formData.orderNumber, "SO-123");
    assert.equal(formData.orderDate, "2026-06-14");
    assert.equal(formData.status, "CONFIRMED");
  });

  it("should validate reserve form and report reserved item errors", () => {
    useSalesOrderStore.getState().setReserveFormData({
      items: [{ id: 1, productId: 2, quantityOrdered: 3, quantityShipped: 0 }],
    });
    useSalesOrderStore.getState().setReserveField("warehouseId", "");
    useSalesOrderStore.getState().setReserveItemField(0, "quantity", "0");

    const valid = useSalesOrderStore.getState().validateReserve();
    assert.equal(valid, false);
    const reserveErrors = useSalesOrderStore.getState().reserveErrors;
    assert.equal(reserveErrors.warehouseId, "Warehouse is required");
    assert.equal(reserveErrors.items, "Enter a quantity for at least one item");
  });

  it("should create a sales order and refresh list", async () => {
    let fetchCalled = false;
    api.get = async () => {
      fetchCalled = true;
      return { data: { data: [], pagination: {} } };
    };

    useSalesOrderStore.getState().setField("customerId", "8");
    useSalesOrderStore.getState().setItemField(0, "productId", "2");
    useSalesOrderStore.getState().setItemField(0, "quantityOrdered", "1");
    useSalesOrderStore.getState().setItemField(0, "unitPrice", "10");

    const response = await useSalesOrderStore.getState().createSalesOrder();
    assert.deepEqual(response, { success: true });
    assert.equal(fetchCalled, true);
  });

  it("should delete a sales order and refresh list", async () => {
    let fetchCalled = false;
    api.get = async () => {
      fetchCalled = true;
      return { data: { data: [], pagination: {} } };
    };

    const result = await useSalesOrderStore.getState().deleteSalesOrder(9);
    assert.equal(result, true);
    assert.equal(fetchCalled, true);
  });
});
