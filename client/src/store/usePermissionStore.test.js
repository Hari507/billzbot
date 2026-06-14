import assert from "node:assert/strict";
import { describe, it, beforeEach } from "node:test";
import { usePermissionStore } from "./usePermissionStore.js";
import api from "../api/axiosInstance.js";

describe("usePermissionStore", () => {
  beforeEach(() => {
    usePermissionStore.setState({
      data: [],
      formData: { name: "", description: "" },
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

  it("should validate required permission fields", () => {
    const valid = usePermissionStore.getState().validate();
    assert.equal(valid, false);
    const errors = usePermissionStore.getState().errors;
    assert.equal(errors.name, "Permission name is required");
  });

  it("should set form data from a permission object", () => {
    usePermissionStore.getState().setFormData({
      name: "Read Reports",
      description: "Allows reading reports",
    });
    const { formData } = usePermissionStore.getState();
    assert.equal(formData.name, "Read Reports");
    assert.equal(formData.description, "Allows reading reports");
  });

  it("should create a permission and refresh data", async () => {
    let fetchCalled = false;
    api.get = async () => {
      fetchCalled = true;
      return { data: { data: [], pagination: {} } };
    };

    usePermissionStore.getState().setField("name", "Write Products");
    const response = await usePermissionStore.getState().createPermission();
    assert.deepEqual(response, { success: true });
    assert.equal(fetchCalled, true);
  });

  it("should edit a permission and refresh data", async () => {
    let fetchCalled = false;
    api.get = async () => {
      fetchCalled = true;
      return { data: { data: [], pagination: {} } };
    };

    usePermissionStore.getState().setField("name", "Manage Inventory");
    const response = await usePermissionStore.getState().editPermission(3);
    assert.deepEqual(response, { success: true });
    assert.equal(fetchCalled, true);
  });

  it("should delete a permission and refresh data", async () => {
    let fetchCalled = false;
    api.get = async () => {
      fetchCalled = true;
      return { data: { data: [], pagination: {} } };
    };

    const result = await usePermissionStore.getState().deletePermission(5);
    assert.equal(result, true);
    assert.equal(fetchCalled, true);
  });
});
