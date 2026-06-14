import { deepStrictEqual, strictEqual } from "node:assert";
import { describe, it, beforeEach } from "node:test";
import api from "../api/axiosInstance.js";
import { useProductBatchStore } from "./useProductBatchStore.js";

const sampleBatch = {
  productId: 11,
  batchNumber: "BATCH-11",
  batchBarcode: "BC-11",
  manufactureDate: "2025-01-01",
  expiryDate: "2025-12-31",
};

const sampleResponse = {
  data: [sampleBatch],
  pagination: { page: 1, limit: 10, total: 1, totalPages: 1 },
};

describe("useProductBatchStore", () => {
  beforeEach(() => {
    useProductBatchStore.setState({
      data: [],
      loading: false,
      error: null,
      formData: {
        productId: "",
        batchNumber: "",
        batchBarcode: "",
        manufactureDate: "",
        expiryDate: "",
      },
      errors: {},
      search: "",
      page: 1,
      limit: 10,
      total: 0,
      totalPages: 0,
    });

    api.get = async () => ({ data: sampleResponse });
    api.post = async () => ({ data: { id: 11 } });
    api.put = async () => ({ data: { id: 11 } });
    api.delete = async () => ({ data: { success: true } });
  });

  it("should validate required batch form fields", () => {
    const isValid = useProductBatchStore.getState().validate();
    const { errors } = useProductBatchStore.getState();

    strictEqual(isValid, false);
    strictEqual(errors.productId, "Product is required");
    strictEqual(errors.batchNumber, "Batch number is required");
  });

  it("should set a field and clear the error", () => {
    useProductBatchStore.setState({ errors: { productId: "Product is required" } });
    useProductBatchStore.getState().setField("productId", "11");

    const { formData, errors } = useProductBatchStore.getState();
    strictEqual(formData.productId, "11");
    strictEqual(errors.productId, "");
  });

  it("should set form data from a batch object", () => {
    useProductBatchStore.getState().setFormData(sampleBatch);
    deepStrictEqual(useProductBatchStore.getState().formData, sampleBatch);
  });

  it("should fetch product batches and update state", async () => {
    await useProductBatchStore.getState().fetchProductBatches();

    const { data, page, total, totalPages, error, loading } = useProductBatchStore.getState();
    deepStrictEqual(data, sampleResponse.data);
    strictEqual(page, 1);
    strictEqual(total, 1);
    strictEqual(totalPages, 1);
    strictEqual(error, null);
    strictEqual(loading, false);
  });

  it("should update search and trigger fetchProductBatches", async () => {
    let called = false;
    const originalFetch = useProductBatchStore.getState().fetchProductBatches;
    useProductBatchStore.setState({
      fetchProductBatches: async () => {
        called = true;
        await originalFetch();
      },
    });

    await useProductBatchStore.getState().setSearch("batch");
    strictEqual(called, true);
    strictEqual(useProductBatchStore.getState().search, "batch");
  });

  it("should update page and trigger fetchProductBatches", async () => {
    let called = false;
    api.get = async () => ({
      data: {
        data: [sampleBatch],
        pagination: { page: 2, limit: 10, total: 1, totalPages: 1 },
      },
    });

    const originalFetch = useProductBatchStore.getState().fetchProductBatches;
    useProductBatchStore.setState({
      fetchProductBatches: async () => {
        called = true;
        await originalFetch();
      },
    });

    await useProductBatchStore.getState().setPage(2);
    strictEqual(called, true);
    strictEqual(useProductBatchStore.getState().page, 2);
  });

  it("should create a product batch and reset the form", async () => {
    useProductBatchStore.getState().setFormData({
      productId: "11",
      batchNumber: "BATCH-11",
      batchBarcode: "BC-11",
      manufactureDate: "2025-01-01",
      expiryDate: "2025-12-31",
    });

    let fetched = false;
    const originalFetch = useProductBatchStore.getState().fetchProductBatches;
    useProductBatchStore.setState({
      fetchProductBatches: async () => {
        fetched = true;
        await originalFetch();
      },
    });

    const result = await useProductBatchStore.getState().createProductBatch();
    strictEqual(result.id, 11);
    strictEqual(fetched, true);
    strictEqual(useProductBatchStore.getState().formData.productId, "");
  });

  it("should edit a product batch and reset the form", async () => {
    useProductBatchStore.getState().setFormData({
      productId: "11",
      batchNumber: "BATCH-11",
      batchBarcode: "BC-11",
      manufactureDate: "2025-01-01",
      expiryDate: "2025-12-31",
    });

    let fetched = false;
    const originalFetch = useProductBatchStore.getState().fetchProductBatches;
    useProductBatchStore.setState({
      fetchProductBatches: async () => {
        fetched = true;
        await originalFetch();
      },
    });

    const result = await useProductBatchStore.getState().editProductBatch(11);
    strictEqual(result.id, 11);
    strictEqual(fetched, true);
    strictEqual(useProductBatchStore.getState().formData.productId, "");
  });

  it("should delete a product batch and refresh data", async () => {
    let fetched = false;
    const originalFetch = useProductBatchStore.getState().fetchProductBatches;
    useProductBatchStore.setState({
      fetchProductBatches: async () => {
        fetched = true;
        await originalFetch();
      },
    });

    const result = await useProductBatchStore.getState().deleteProductBatch(11);
    strictEqual(result, true);
    strictEqual(fetched, true);
  });
});
