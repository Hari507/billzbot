import assert from "node:assert/strict";
import { describe, it, beforeEach } from "node:test";
import { useCustomerStore } from "./useCustomerStore.js";
import api from "../api/axiosInstance.js";

describe("useCustomerStore", () => {
  beforeEach(() => {
    useCustomerStore.setState({
      data: [],
      loading: false,
      error: null,
      formData: {
        firstName: "",
        lastName: "",
        email: "invalid",
        phone: "abc",
        taxNumber: "x".repeat(51),
        shippingAddress: "",
        billingAddress: "",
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

  it("should validate required customer fields and email/phone rules", () => {
    const valid = useCustomerStore.getState().validate();

    assert.equal(valid, false);
    const errors = useCustomerStore.getState().errors;
    assert.equal(errors.firstName, "First name is required");
    assert.equal(errors.lastName, "Last name is required");
    assert.equal(errors.email, "Email must be valid");
    assert.equal(errors.phone, "Phone must be a valid phone number");
    assert.equal(errors.taxNumber, "Tax number must be 50 characters or fewer");
    assert.equal(errors.status, "Status is invalid");
  });

  it("should set form data from a customer object", () => {
    useCustomerStore.getState().setFormData({
      firstName: "John",
      lastName: "Doe",
      email: "john@example.com",
      phone: "+1234567890",
      taxNumber: "GST123",
      shippingAddress: "123 St",
      billingAddress: "456 St",
      status: "INACTIVE",
    });

    const formData = useCustomerStore.getState().formData;
    assert.equal(formData.firstName, "John");
    assert.equal(formData.lastName, "Doe");
    assert.equal(formData.email, "john@example.com");
    assert.equal(formData.status, "INACTIVE");
  });

  it("should create a customer and refresh customers", async () => {
    let fetchCalled = false;
    api.get = async () => {
      fetchCalled = true;
      return { data: { data: [], pagination: {} } };
    };

    useCustomerStore.getState().setField("firstName", "Jane");
    useCustomerStore.getState().setField("lastName", "Doe");
    useCustomerStore.getState().setField("email", "jane@example.com");
    useCustomerStore.getState().setField("phone", "+911234567890");
    useCustomerStore.getState().setField("status", "ACTIVE");

    const response = await useCustomerStore.getState().createCustomer();
    assert.deepEqual(response, { success: true });
    assert.equal(fetchCalled, true);
  });

  it("should edit a customer and refresh customers", async () => {
    let fetchCalled = false;
    api.get = async () => {
      fetchCalled = true;
      return { data: { data: [], pagination: {} } };
    };

    useCustomerStore.getState().setField("firstName", "Jane");
    useCustomerStore.getState().setField("lastName", "Doe");
    useCustomerStore.getState().setField("email", "jane@example.com");
    useCustomerStore.getState().setField("phone", "+911234567890");

    const response = await useCustomerStore.getState().editCustomer(123);
    assert.deepEqual(response, { success: true });
    assert.equal(fetchCalled, true);
  });

  it("should delete a customer and refresh customers", async () => {
    let fetchCalled = false;
    api.get = async () => {
      fetchCalled = true;
      return { data: { data: [], pagination: {} } };
    };

    const result = await useCustomerStore.getState().deleteCustomer(456);
    assert.equal(result, true);
    assert.equal(fetchCalled, true);
  });
});
