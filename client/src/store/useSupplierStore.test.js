import assert from "node:assert/strict";
import { describe, it, beforeEach } from "node:test";
import { useSupplierStore } from "./useSupplierStore.js";
import api from "../api/axiosInstance.js";

describe("useSupplierStore", () => {
  beforeEach(() => {
    useSupplierStore.setState({
      data: [],
      loading: false,
      error: null,
      formData: {
        companyName: "",
        contactName: "",
        email: "invalid",
        phone: "abc",
        taxNumber: "x".repeat(51),
        address: "",
        status: "UNKNOWN",
      },
      errors: {},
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

  it("should validate supplier fields and return expected errors", () => {
    const valid = useSupplierStore.getState().validate();

    assert.equal(valid, false);
    const errors = useSupplierStore.getState().errors;
    assert.equal(errors.companyName, "Company name is required");
    assert.equal(errors.email, "Email must be valid");
    assert.equal(errors.phone, "Phone must be a valid phone number");
    assert.equal(errors.taxNumber, "Tax number must be 50 characters or fewer");
    assert.equal(errors.status, "Status is invalid");
  });

  it("should set form data from a supplier object", () => {
    useSupplierStore.getState().setFormData({
      companyName: "Acme Co",
      contactName: "Alice",
      email: "alice@example.com",
      phone: "+1234567890",
      taxNumber: "TIN123",
      address: "123 Main St",
      status: "INACTIVE",
    });

    const formData = useSupplierStore.getState().formData;
    assert.equal(formData.companyName, "Acme Co");
    assert.equal(formData.contactName, "Alice");
    assert.equal(formData.email, "alice@example.com");
    assert.equal(formData.status, "INACTIVE");
  });

  it("should create a supplier and refresh the list", async () => {
    let fetchCalled = false;
    api.get = async () => {
      fetchCalled = true;
      return { data: { data: [], pagination: {} } };
    };

    useSupplierStore.getState().setField("companyName", "Acme Co");
    useSupplierStore.getState().setField("email", "acme@example.com");
    useSupplierStore.getState().setField("phone", "+1234567890");
    useSupplierStore.getState().setField("status", "ACTIVE");

    const response = await useSupplierStore.getState().createSupplier();
    assert.deepEqual(response, { success: true });
    assert.equal(fetchCalled, true);
  });

  it("should edit a supplier and refresh the list", async () => {
    let fetchCalled = false;
    api.get = async () => {
      fetchCalled = true;
      return { data: { data: [], pagination: {} } };
    };

    useSupplierStore.getState().setField("companyName", "Acme Co");
    useSupplierStore.getState().setField("email", "acme@example.com");

    const response = await useSupplierStore.getState().editSupplier(55);
    assert.deepEqual(response, { success: true });
    assert.equal(fetchCalled, true);
  });

  it("should delete a supplier and refresh the list", async () => {
    let fetchCalled = false;
    api.get = async () => {
      fetchCalled = true;
      return { data: { data: [], pagination: {} } };
    };

    const result = await useSupplierStore.getState().deleteSupplier(88);
    assert.equal(result, true);
    assert.equal(fetchCalled, true);
  });
});
