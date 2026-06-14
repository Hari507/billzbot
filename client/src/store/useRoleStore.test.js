import assert from "node:assert/strict";
import { describe, it, beforeEach } from "node:test";
import { useRoleStore } from "./useRoleStore.js";
import api from "../api/axiosInstance.js";

describe("useRoleStore", () => {
  beforeEach(() => {
    useRoleStore.setState({
      data: [],
      formData: { name: "", description: "", permissionIds: [] },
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

  it("should validate role name and description length", () => {
    const valid = useRoleStore.getState().validate();
    assert.equal(valid, false);
    const errors = useRoleStore.getState().errors;
    assert.equal(errors.name, "Role name is required");
  });

  it("should set form data from a role object", () => {
    useRoleStore.getState().setFormData({
      name: "Admin",
      description: "Has full access",
      permissions: [{ id: 1 }, { id: 2 }],
    });

    const { formData } = useRoleStore.getState();
    assert.equal(formData.name, "Admin");
    assert.equal(formData.description, "Has full access");
    assert.deepEqual(formData.permissionIds, [1, 2]);
  });

  it("should toggle role permissions correctly", () => {
    useRoleStore.getState().setField("permissionIds", [1]);
    useRoleStore.getState().togglePermission(2);
    assert.deepEqual(useRoleStore.getState().formData.permissionIds, [1, 2]);

    useRoleStore.getState().togglePermission(1);
    assert.deepEqual(useRoleStore.getState().formData.permissionIds, [2]);
  });

  it("should create a role and refresh list", async () => {
    let fetchCalled = false;
    api.get = async () => {
      fetchCalled = true;
      return { data: { data: [], pagination: {} } };
    };

    useRoleStore.getState().setField("name", "Manager");
    const response = await useRoleStore.getState().createRole();
    assert.deepEqual(response, { success: true });
    assert.equal(fetchCalled, true);
  });

  it("should edit a role and refresh list", async () => {
    let fetchCalled = false;
    api.get = async () => {
      fetchCalled = true;
      return { data: { data: [], pagination: {} } };
    };

    useRoleStore.getState().setField("name", "Supervisor");
    const response = await useRoleStore.getState().editRole(5);
    assert.deepEqual(response, { success: true });
    assert.equal(fetchCalled, true);
  });

  it("should delete a role and refresh list", async () => {
    let fetchCalled = false;
    api.get = async () => {
      fetchCalled = true;
      return { data: { data: [], pagination: {} } };
    };

    const result = await useRoleStore.getState().deleteRole(8);
    assert.equal(result, true);
    assert.equal(fetchCalled, true);
  });
});
