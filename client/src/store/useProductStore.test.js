import assert from "node:assert/strict";
import { describe, it, beforeEach, afterEach } from "node:test";
import { useProductStore } from "./useProductStore.js";
import api from "../api/axiosInstance.js";

describe("useProductStore", () => {
  beforeEach(() => {
    useProductStore.setState({
      data: [],
      loading: false,
      error: null,
      formData: {
        categoryId: "",
        brandId: "",
        unitId: "",
        sku: "",
        barcode: "",
        name: "",
        description: "",
        costPrice: "-1",
        mrp: "-1",
        sellingPrice: "-1",
        taxRate: "-1",
        reorderLevel: "-1",
        isSerialized: false,
        isActive: true,
      },
      errors: {},
      search: "",
      page: 1,
      limit: 10,
      total: 0,
      totalPages: 0,
    });

    api.get = async () => ({ data: { data: [], pagination: {} } });
    api.post = async () => ({ data: { ok: true } });
    api.put = async () => ({ data: { ok: true } });
    api.delete = async () => ({ data: { ok: true } });
  });

  afterEach(() => {
    useProductStore.setState({
      data: [],
      loading: false,
      error: null,
      formData: {},
      errors: {},
      search: "",
      page: 1,
      limit: 10,
      total: 0,
      totalPages: 0,
    });
  });

  it("should validate required product fields and value constraints", () => {
    const valid = useProductStore.getState().validate();

    assert.equal(valid, false);
    const errors = useProductStore.getState().errors;
    assert.equal(errors.sku, "SKU is required");
    assert.equal(errors.name, "Name is required");
    assert.equal(errors.costPrice, "Cost price is required and must be 0 or more");
    assert.equal(errors.mrp, "MRP is required and must be 0 or more");
    assert.equal(errors.sellingPrice, "Selling price is required and must be 0 or more");
    assert.equal(errors.taxRate, "Tax rate must be 0 or more");
    assert.equal(errors.reorderLevel, "Reorder level must be a whole number 0 or more");
  });

  it("should reset form data and errors", () => {
    useProductStore.getState().resetForm();

    const state = useProductStore.getState();
    assert.equal(Object.keys(state.errors).length, 0);
    assert.equal(typeof state.formData.sku, "string");
    assert.equal(typeof state.formData.barcode, "string");
    assert.equal(state.formData.name, "");
  });

  it("should set form data from a product object", () => {
    useProductStore.getState().setFormData({
      categoryId: 3,
      brandId: 5,
      unitId: 7,
      sku: "TESTSKU",
      barcode: "12345",
      name: "Test Product",
      description: "Description",
      costPrice: "10.00",
      mrp: "15.00",
      sellingPrice: "12.00",
      taxRate: "18.00",
      reorderLevel: "5",
      isSerialized: true,
      isActive: false,
    });

    const formData = useProductStore.getState().formData;
    assert.equal(formData.categoryId, 3);
    assert.equal(formData.brandId, 5);
    assert.equal(formData.unitId, 7);
    assert.equal(formData.sku, "TESTSKU");
    assert.equal(formData.name, "Test Product");
    assert.equal(formData.isSerialized, true);
    assert.equal(formData.isActive, false);
  });

  it("should create a product and refresh products", async () => {
    let fetchCalled = false;
    api.get = async () => {
      fetchCalled = true;
      return { data: { data: [], pagination: {} } };
    };
    api.post = async (path, payload) => {
      assert.equal(path, "products");
      assert.equal(payload.name, "New Product");
      return { data: { success: true } };
    };

    useProductStore.getState().setField("name", "New Product");
    useProductStore.getState().setField("sku", "SKU1");
    useProductStore.getState().setField("costPrice", "1.00");
    useProductStore.getState().setField("mrp", "2.00");
    useProductStore.getState().setField("sellingPrice", "1.50");
    useProductStore.getState().setField("taxRate", "5.00");
    useProductStore.getState().setField("reorderLevel", "1");

    const response = await useProductStore.getState().createProduct();
    assert.deepEqual(response, { success: true });
    assert.equal(fetchCalled, true);
  });

  it("should edit a product and refresh products", async () => {
    let fetchCalled = false;
    api.get = async () => {
      fetchCalled = true;
      return { data: { data: [], pagination: {} } };
    };
    api.put = async (path, payload) => {
      assert.equal(path, "products/12");
      assert.equal(payload.name, "Updated Product");
      return { data: { success: true } };
    };

    useProductStore.getState().setField("name", "Updated Product");
    useProductStore.getState().setField("sku", "SKU2");
    useProductStore.getState().setField("costPrice", "2.00");
    useProductStore.getState().setField("mrp", "3.00");
    useProductStore.getState().setField("sellingPrice", "2.50");
    useProductStore.getState().setField("taxRate", "8.00");
    useProductStore.getState().setField("reorderLevel", "2");

    const response = await useProductStore.getState().editProduct(12);
    assert.deepEqual(response, { success: true });
    assert.equal(fetchCalled, true);
  });

  it("should delete a product and refresh products", async () => {
    let fetchCalled = false;
    api.get = async () => {
      fetchCalled = true;
      return { data: { data: [], pagination: {} } };
    };
    api.delete = async (path) => {
      assert.equal(path, "products/14");
      return { data: { success: true } };
    };

    const result = await useProductStore.getState().deleteProduct(14);
    assert.equal(result, true);
    assert.equal(fetchCalled, true);
  });
});
