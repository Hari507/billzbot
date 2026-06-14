import assert from "node:assert/strict";
import { describe, it, beforeEach } from "node:test";
import { useCategoryStore } from "./useCategoryStore.js";
import api from "../api/axiosInstance.js";

describe("useCategoryStore", () => {
  beforeEach(() => {
    useCategoryStore.setState({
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

  it("should validate category name and description", () => {
    const valid = useCategoryStore.getState().validate();
    assert.equal(valid, false);
    const errors = useCategoryStore.getState().errors;
    assert.equal(errors.name, "Name is required");
    assert.equal(errors.description, "Description is required");
  });

  it("should set form data from a category object", () => {
    useCategoryStore.getState().setFormData({
      name: "Category A",
      description: "Test category",
      isActive: false,
    });

    const formData = useCategoryStore.getState().formData;
    assert.equal(formData.name, "Category A");
    assert.equal(formData.description, "Test category");
    assert.equal(formData.isActive, false);
  });

  it("should create a category and refresh data", async () => {
    let fetchCalled = false;
    api.get = async () => {
      fetchCalled = true;
      return { data: { data: [], pagination: {} } };
    };

    useCategoryStore.getState().setField("name", "Category X");
    useCategoryStore.getState().setField("description", "Description X");

    const response = await useCategoryStore.getState().createCategory();
    assert.deepEqual(response, { success: true });
    assert.equal(fetchCalled, true);
  });

  it("should edit a category and refresh data", async () => {
    let fetchCalled = false;
    api.get = async () => {
      fetchCalled = true;
      return { data: { data: [], pagination: {} } };
    };

    useCategoryStore.getState().setField("name", "Category Y");
    useCategoryStore.getState().setField("description", "Description Y");

    const response = await useCategoryStore.getState().editCategory(12);
    assert.deepEqual(response, { success: true });
    assert.equal(fetchCalled, true);
  });

  it("should delete a category and refresh data", async () => {
    let fetchCalled = false;
    api.get = async () => {
      fetchCalled = true;
      return { data: { data: [], pagination: {} } };
    };

    const result = await useCategoryStore.getState().deleteCategory(99);
    assert.equal(result, true);
    assert.equal(fetchCalled, true);
  });
});
