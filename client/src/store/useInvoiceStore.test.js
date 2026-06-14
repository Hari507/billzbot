import assert from "node:assert/strict";
import { describe, it, beforeEach } from "node:test";
import { useInvoiceStore } from "./useInvoiceStore.js";
import api from "../api/axiosInstance.js";

describe("useInvoiceStore", () => {
  beforeEach(() => {
    useInvoiceStore.setState({
      data: [],
      detail: null,
      error: null,
      loading: false,
      formData: {
        customerId: "",
        salesOrderId: "",
        invoiceNumber: "",
        invoiceDate: new Date().toISOString().slice(0, 10),
        paymentStatus: "UNPAID",
        holdNotes: "",
        items: [
          {
            productId: "",
            warehouseId: "",
            batchId: "",
            quantity: "1",
            unitPrice: "",
          },
        ],
      },
      errors: {},
      addItemData: {
        productId: "",
        warehouseId: "",
        batchId: "",
        quantity: "1",
        unitPrice: "",
      },
      addItemErrors: {},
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

  it("should fail validation when required invoice fields are missing", () => {
    useInvoiceStore.getState().setItemField(0, "quantity", "");
    const valid = useInvoiceStore.getState().validate();
    assert.equal(valid, false);
    const errors = useInvoiceStore.getState().errors;
    assert.equal(errors.customerId, "Customer is required");
    assert.equal(errors.items, "Add at least one item");
  });

  it("should set and clear invoice fields", () => {
    useInvoiceStore.getState().setField("customerId", "5");
    useInvoiceStore.getState().setField("invoiceNumber", "INV-01");
    const state = useInvoiceStore.getState();
    assert.equal(state.formData.customerId, "5");
    assert.equal(state.formData.invoiceNumber, "INV-01");
    assert.equal(state.errors.customerId, "");
  });

  it("should add and remove invoice items correctly", () => {
    useInvoiceStore.getState().addFormItem();
    assert.equal(useInvoiceStore.getState().formData.items.length, 2);

    useInvoiceStore.getState().removeFormItem(0);
    assert.equal(useInvoiceStore.getState().formData.items.length, 1);
  });

  it("should validate item details and report item-specific errors", () => {
    useInvoiceStore.getState().setField("customerId", "10");
    useInvoiceStore.getState().setItemField(0, "productId", "0");
    useInvoiceStore.getState().setItemField(0, "warehouseId", "abc");
    useInvoiceStore.getState().setItemField(0, "quantity", "0");
    useInvoiceStore.getState().setItemField(0, "unitPrice", "-5");

    const valid = useInvoiceStore.getState().validate();
    assert.equal(valid, false);
    const errors = useInvoiceStore.getState().errors;
    assert.equal(errors["items.0.productId"], "Product is required");
    assert.equal(errors["items.0.warehouseId"], "Warehouse is required");
    assert.equal(errors["items.0.quantity"], "Quantity must be greater than 0");
    assert.equal(errors["items.0.unitPrice"], "Unit price must be greater than 0");
  });

  it("should set invoice form data from an existing invoice", () => {
    useInvoiceStore.getState().setFormData({
      customerId: 8,
      salesOrderId: 12,
      invoiceNumber: "INV-123",
      invoiceDate: "2026-06-14T00:00:00.000Z",
      paymentStatus: "PAID",
      holdNotes: "Test hold note",
    });

    const formData = useInvoiceStore.getState().formData;
    assert.equal(formData.customerId, 8);
    assert.equal(formData.salesOrderId, 12);
    assert.equal(formData.invoiceNumber, "INV-123");
    assert.equal(formData.paymentStatus, "PAID");
    assert.equal(formData.holdNotes, "Test hold note");
  });

  it("should load sales order items into invoice form", async () => {
    api.get = async (url) => {
      if (url === "sales-orders/42") {
        return {
          data: {
            customerId: 7,
            items: [
              {
                productId: 2,
                unitPrice: "10",
                quantityOrdered: "5",
                quantityShipped: "2",
                reservations: [
                  { status: "ACTIVE", warehouseId: 3, batchId: 4, quantityReserved: 1 },
                ],
              },
            ],
          },
        };
      }
      return { data: { data: [], pagination: {} } };
    };

    await useInvoiceStore.getState().loadSalesOrderItems("42");
    const formData = useInvoiceStore.getState().formData;
    assert.equal(formData.customerId, 7);
    assert.equal(formData.salesOrderId, "42");
    assert.equal(formData.items[0].productId, 2);
    assert.equal(formData.items[0].warehouseId, 3);
    assert.equal(formData.items[0].batchId, 4);
    assert.equal(formData.items[0].quantity, 1);
  });

  it("should create an invoice and refresh invoices", async () => {
    let fetchCalled = false;
    api.post = async () => ({ data: { success: true } });
    api.get = async () => {
      fetchCalled = true;
      return { data: { data: [], pagination: {} } };
    };

    useInvoiceStore.getState().setField("customerId", "6");
    useInvoiceStore.getState().setItemField(0, "productId", "1");
    useInvoiceStore.getState().setItemField(0, "warehouseId", "2");
    useInvoiceStore.getState().setItemField(0, "quantity", "1");
    useInvoiceStore.getState().setItemField(0, "unitPrice", "5");

    const response = await useInvoiceStore.getState().createInvoice();
    assert.deepEqual(response, { success: true });
    assert.equal(fetchCalled, true);
  });

  it("should delete an invoice and refresh invoices", async () => {
    let fetchCalled = false;
    api.get = async () => {
      fetchCalled = true;
      return { data: { data: [], pagination: {} } };
    };

    const result = await useInvoiceStore.getState().deleteInvoice(11);
    assert.equal(result, true);
    assert.equal(fetchCalled, true);
  });
});
