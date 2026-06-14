import assert from "node:assert/strict";
import { describe, it, beforeEach } from "node:test";
import { useUnitStore } from "./useUnitStore.js";
import api from "../api/axiosInstance.js";

describe("useUnitStore", () => {
  beforeEach(() => {
    useUnitStore.setState({
      data: [],
      loading: false,
      error: null,
      formData: { name: "", code: "", description: "", isActive: true },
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

  it("should validate required unit fields", () => {
    const valid = useUnitStore.getState().validate();
    assert.equal(valid, false);
    const errors = useUnitStore.getState().errors;
    assert.equal(errors.name, "Name is required");
    assert.equal(errors.code, "Code is required");
  });

  it("should set form data from a unit object", () => {
    useUnitStore.getState().setFormData({
      name: "Kilogram",
      code: "KG",
      description: "Weight unit",
      isActive: false,
    });

    const { formData } = useUnitStore.getState();
    assert.equal(formData.name, "Kilogram");
    assert.equal(formData.code, "KG");
    assert.equal(formData.description, "Weight unit");
    assert.equal(formData.isActive, false);
  });

  it("should set field and clear errors", () => {
    useUnitStore.getState().setField("name", "Liter");
    useUnitStore.getState().setField("code", "L");

    const { formData, errors } = useUnitStore.getState();
    assert.equal(formData.name, "Liter");
    assert.equal(formData.code, "L");
    assert.equal(errors.name, "");
    assert.equal(errors.code, "");
  });

  it("should create a unit and refresh data", async () => {
    let fetchCalled = false;
    api.get = async () => {
      fetchCalled = true;
      return { data: { data: [], pagination: {} } };
    };

    useUnitStore.getState().setField("name", "Piece");
    useUnitStore.getState().setField("code", "PCS");
    const response = await useUnitStore.getState().createUnit();
    assert.deepEqual(response, { success: true });
    assert.equal(fetchCalled, true);
  });

  it("should edit a unit and refresh data", async () => {
    let fetchCalled = false;
    api.get = async () => {
      fetchCalled = true;
      return { data: { data: [], pagination: {} } };
    };

    useUnitStore.getState().setField("name", "Piece");
    useUnitStore.getState().setField("code", "PCS");
    const response = await useUnitStore.getState().editUnit(4);
    assert.deepEqual(response, { success: true });
    assert.equal(fetchCalled, true);
  });

  it("should delete a unit and refresh data", async () => {
    let fetchCalled = false;
    api.get = async () => {
      fetchCalled = true;
      return { data: { data: [], pagination: {} } };
    };

    const result = await useUnitStore.getState().deleteUnit(11);
    assert.equal(result, true);
    assert.equal(fetchCalled, true);
  });
});
