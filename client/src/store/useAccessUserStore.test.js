import assert from "node:assert/strict";
import { describe, it, beforeEach } from "node:test";
import { useAccessUserStore } from "./useAccessUserStore.js";
import api from "../api/axiosInstance.js";

describe("useAccessUserStore", () => {
  beforeEach(() => {
    useAccessUserStore.setState({
      data: [],
      formData: { name: "", email: "", password: "", status: "active", roleId: "" },
      errors: {},
      error: null,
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

  it("should validate required user fields", () => {
    const valid = useAccessUserStore.getState().validate();
    assert.equal(valid, false);
    const errors = useAccessUserStore.getState().errors;
    assert.equal(errors.name, "Name is required");
    assert.equal(errors.email, "Email is required");
    assert.equal(errors.password, "Password must be at least 6 characters");
  });

  it("should set form data from a user object", () => {
    useAccessUserStore.getState().setFormData({
      name: "Jane Doe",
      email: "jane@example.com",
      status: "inactive",
      roles: [{ id: 4 }],
    });
    const { formData } = useAccessUserStore.getState();
    assert.equal(formData.name, "Jane Doe");
    assert.equal(formData.email, "jane@example.com");
    assert.equal(formData.password, "");
    assert.equal(formData.status, "inactive");
    assert.equal(formData.roleId, 4);
  });

  it("should validate editing without password", () => {
    useAccessUserStore.getState().setField("email", "john@example.com");
    useAccessUserStore.getState().setField("name", "John");

    const valid = useAccessUserStore.getState().validate({ isEditing: true });
    assert.equal(valid, true);
    assert.equal(useAccessUserStore.getState().errors.password, undefined);
  });

  it("should create a user and refresh data", async () => {
    let fetchCalled = false;
    api.get = async () => {
      fetchCalled = true;
      return { data: { data: [], pagination: {} } };
    };

    useAccessUserStore.getState().setField("name", "Alice");
    useAccessUserStore.getState().setField("email", "alice@example.com");
    useAccessUserStore.getState().setField("password", "secret123");
    const response = await useAccessUserStore.getState().createUser();
    assert.deepEqual(response, { success: true });
    assert.equal(fetchCalled, true);
  });

  it("should edit a user and refresh data", async () => {
    let fetchCalled = false;
    api.get = async () => {
      fetchCalled = true;
      return { data: { data: [], pagination: {} } };
    };

    useAccessUserStore.getState().setField("name", "Alice B");
    useAccessUserStore.getState().setField("email", "aliceb@example.com");
    const response = await useAccessUserStore.getState().editUser(2);
    assert.deepEqual(response, { success: true });
    assert.equal(fetchCalled, true);
  });

  it("should delete a user and refresh data", async () => {
    let fetchCalled = false;
    api.get = async () => {
      fetchCalled = true;
      return { data: { data: [], pagination: {} } };
    };

    const result = await useAccessUserStore.getState().deleteUser(12);
    assert.equal(result, true);
    assert.equal(fetchCalled, true);
  });
});
