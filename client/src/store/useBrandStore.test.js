import assert from "node:assert/strict";
import { describe, it, beforeEach } from "node:test";
import { useBrandStore } from "./useBrandStore.js";
import api from "../api/axiosInstance.js";

describe("useBrandStore", () => {
  beforeEach(() => {
    useBrandStore.setState({
      data: [],
      loading: false,
      error: null,
      formData: {
        name: "",
        description: "",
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

  it("should validate brand name and description", () => {
    const valid = useBrandStore.getState().validate();
    assert.equal(valid, false);
    const errors = useBrandStore.getState().errors;
    assert.equal(errors.name, "Name is required");
    assert.equal(errors.description, "Description is required");
  });

  it("should set form data from a brand object", () => {
    useBrandStore.getState().setFormData({
      name: "Brand A",
      description: "Brand description",
      isActive: false,
    });

    const formData = useBrandStore.getState().formData;
    assert.equal(formData.name, "Brand A");
    assert.equal(formData.description, "Brand description");
    assert.equal(formData.isActive, false);
  });

  it("should create a brand and refresh data", async () => {
    let fetchCalled = false;
    api.get = async () => {
      fetchCalled = true;
      return { data: { data: [], pagination: {} } };
    };

    useBrandStore.getState().setField("name", "Brand X");
    useBrandStore.getState().setField("description", "Desc");

    const response = await useBrandStore.getState().createBrand();
    assert.deepEqual(response, { success: true });
    assert.equal(fetchCalled, true);
  });

  it("should edit a brand and refresh data", async () => {
    let fetchCalled = false;
    api.get = async () => {
      fetchCalled = true;
      return { data: { data: [], pagination: {} } };
    };

    useBrandStore.getState().setField("name", "Brand Y");
    useBrandStore.getState().setField("description", "Desc");

    const response = await useBrandStore.getState().editBrand(21);
    assert.deepEqual(response, { success: true });
    assert.equal(fetchCalled, true);
  });

  it("should delete a brand and refresh data", async () => {
    let fetchCalled = false;
    api.get = async () => {
      fetchCalled = true;
      return { data: { data: [], pagination: {} } };
    };

    const result = await useBrandStore.getState().deleteBrand(34);
    assert.equal(result, true);
    assert.equal(fetchCalled, true);
  });
});
