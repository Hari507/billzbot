import assert from "node:assert/strict";
import { describe, it, beforeEach } from "node:test";
import { useWarehouseStore } from "./useWarehouseStore.js";
import api from "../api/axiosInstance.js";

describe("useWarehouseStore", () => {
  beforeEach(() => {
    useWarehouseStore.setState({
      data: [],
      loading: false,
      error: null,
      formData: {
        code: "",
        name: "",
        location: "",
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
    api.post = async () => ({ data: { success: true } });
    api.put = async () => ({ data: { success: true } });
    api.delete = async () => ({ data: { success: true } });
  });

  it("should validate required warehouse fields", () => {
    const valid = useWarehouseStore.getState().validate();
    assert.equal(valid, false);
    const errors = useWarehouseStore.getState().errors;
    assert.equal(errors.code, "Code is required");
    assert.equal(errors.name, "Name is required");
  });

  it("should set form data from a warehouse object", () => {
    useWarehouseStore.getState().setFormData({
      code: "w123",
      name: "Warehouse A",
      location: "Shelf 1",
      isActive: false,
    });

    const formData = useWarehouseStore.getState().formData;
    assert.equal(formData.code, "w123");
    assert.equal(formData.name, "Warehouse A");
    assert.equal(formData.location, "Shelf 1");
    assert.equal(formData.isActive, false);
  });

  it("should normalize code and clear errors when setting fields", () => {
    useWarehouseStore.getState().setField("code", "w123!#");
    useWarehouseStore.getState().setField("name", "Warehouse B");

    const { formData, errors } = useWarehouseStore.getState();
    assert.equal(formData.code, "W123");
    assert.equal(formData.name, "Warehouse B");
    assert.equal(errors.code, "");
    assert.equal(errors.name, "");
  });

  it("should create a warehouse and refresh data", async () => {
    let fetchCalled = false;
    api.get = async () => {
      fetchCalled = true;
      return { data: { data: [], pagination: {} } };
    };

    useWarehouseStore.getState().setField("code", "W001");
    useWarehouseStore.getState().setField("name", "Warehouse C");

    const response = await useWarehouseStore.getState().createWarehouse();
    assert.deepEqual(response, { success: true });
    assert.equal(fetchCalled, true);
  });

  it("should edit a warehouse and refresh data", async () => {
    let fetchCalled = false;
    api.get = async () => {
      fetchCalled = true;
      return { data: { data: [], pagination: {} } };
    };

    useWarehouseStore.getState().setField("code", "W002");
    useWarehouseStore.getState().setField("name", "Warehouse D");

    const response = await useWarehouseStore.getState().editWarehouse(7);
    assert.deepEqual(response, { success: true });
    assert.equal(fetchCalled, true);
  });

  it("should delete a warehouse and refresh data", async () => {
    let fetchCalled = false;
    api.get = async () => {
      fetchCalled = true;
      return { data: { data: [], pagination: {} } };
    };

    const result = await useWarehouseStore.getState().deleteWarehouse(8);
    assert.equal(result, true);
    assert.equal(fetchCalled, true);
  });
});
