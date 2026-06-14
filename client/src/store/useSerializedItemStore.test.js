import { deepStrictEqual, strictEqual } from "node:assert";
import { describe, it, beforeEach } from "node:test";
import api from "../api/axiosInstance.js";
import { useSerializedItemStore } from "./useSerializedItemStore.js";

const sampleItem = {
  id: 500,
  productId: 20,
  warehouseId: 10,
  batchId: 3,
  serialNumber: "SN-TEST-500",
  serialBarcode: "BC-500",
  status: "AVAILABLE",
};

const sampleApiResponse = {
  data: [sampleItem],
  pagination: { page: 1, limit: 10, total: 1, totalPages: 1 },
};

describe("useSerializedItemStore", () => {
  beforeEach(() => {
    useSerializedItemStore.setState({
      data: [],
      loading: false,
      error: null,
      formData: {
        productId: "",
        warehouseId: "",
        batchId: "",
        serialNumber: "",
        serialBarcode: "",
        status: "AVAILABLE",
      },
      errors: {},
      search: "",
      page: 1,
      limit: 10,
      total: 0,
      totalPages: 0,
    });

    api.get = async () => ({ data: sampleApiResponse });
    api.post = async () => ({ data: { id: 500 } });
    api.put = async () => ({ data: { id: 500 } });
    api.delete = async () => ({ data: { success: true } });
  });

  it("should validate required serialized item fields", () => {
    const isValid = useSerializedItemStore.getState().validate();
    const { errors } = useSerializedItemStore.getState();

    strictEqual(isValid, false);
    strictEqual(errors.productId, "Product is required");
    strictEqual(errors.warehouseId, "Warehouse is required");
    strictEqual(errors.serialNumber, "Serial number is required");
  });

  it("should set field value and clear error", () => {
    useSerializedItemStore.setState({ errors: { productId: "Product is required" } });
    useSerializedItemStore.getState().setField("productId", "5");

    const { formData, errors } = useSerializedItemStore.getState();
    strictEqual(formData.productId, "5");
    strictEqual(errors.productId, "");
  });

  it("should set form data from an item object", () => {
    useSerializedItemStore.getState().setFormData(sampleItem);

    const { formData } = useSerializedItemStore.getState();
    deepStrictEqual(formData, {
      productId: sampleItem.productId,
      warehouseId: sampleItem.warehouseId,
      batchId: sampleItem.batchId,
      serialNumber: sampleItem.serialNumber,
      serialBarcode: sampleItem.serialBarcode,
      status: sampleItem.status,
    });
  });

  it("should fetch serialized items and update state", async () => {
    await useSerializedItemStore.getState().fetchSerializedItems();

    const { data, page, total, totalPages, error, loading } = useSerializedItemStore.getState();
    deepStrictEqual(data, sampleApiResponse.data);
    strictEqual(page, 1);
    strictEqual(total, 1);
    strictEqual(totalPages, 1);
    strictEqual(error, null);
    strictEqual(loading, false);
  });

  it("should update search and trigger fetchSerializedItems", async () => {
    let called = false;
    const originalFetch = useSerializedItemStore.getState().fetchSerializedItems;
    useSerializedItemStore.setState({
      fetchSerializedItems: async () => {
        called = true;
        await originalFetch();
      },
    });

    await useSerializedItemStore.getState().setSearch("serial");
    strictEqual(called, true);
    strictEqual(useSerializedItemStore.getState().search, "serial");
  });

  it("should update page and trigger fetchSerializedItems", async () => {
    let called = false;
    api.get = async () => ({
      data: {
        data: sampleApiResponse.data,
        pagination: { page: 2, limit: 10, total: 1, totalPages: 1 },
      },
    });

    const originalFetch = useSerializedItemStore.getState().fetchSerializedItems;
    useSerializedItemStore.setState({
      fetchSerializedItems: async () => {
        called = true;
        await originalFetch();
      },
    });

    await useSerializedItemStore.getState().setPage(2);
    strictEqual(called, true);
    strictEqual(useSerializedItemStore.getState().page, 2);
  });

  it("should create a serialized item and reset form", async () => {
    useSerializedItemStore.getState().setFormData({
      productId: "20",
      warehouseId: "10",
      batchId: "3",
      serialNumber: "SN-TEST-500",
      serialBarcode: "BC-500",
      status: "AVAILABLE",
    });

    let fetched = false;
    const originalFetch = useSerializedItemStore.getState().fetchSerializedItems;
    useSerializedItemStore.setState({
      fetchSerializedItems: async () => {
        fetched = true;
        await originalFetch();
      },
    });

    const result = await useSerializedItemStore.getState().createSerializedItem();
    strictEqual(result.id, 500);
    strictEqual(fetched, true);
    strictEqual(useSerializedItemStore.getState().formData.productId, "");
  });

  it("should edit a serialized item and reset form", async () => {
    useSerializedItemStore.getState().setFormData({
      productId: "20",
      warehouseId: "10",
      batchId: "3",
      serialNumber: "SN-TEST-500",
      serialBarcode: "BC-500",
      status: "AVAILABLE",
    });

    let fetched = false;
    const originalFetch = useSerializedItemStore.getState().fetchSerializedItems;
    useSerializedItemStore.setState({
      fetchSerializedItems: async () => {
        fetched = true;
        await originalFetch();
      },
    });

    const result = await useSerializedItemStore.getState().editSerializedItem(500);
    strictEqual(result.id, 500);
    strictEqual(fetched, true);
    strictEqual(useSerializedItemStore.getState().formData.productId, "");
  });

  it("should delete a serialized item and refresh data", async () => {
    let fetched = false;
    const originalFetch = useSerializedItemStore.getState().fetchSerializedItems;
    useSerializedItemStore.setState({
      fetchSerializedItems: async () => {
        fetched = true;
        await originalFetch();
      },
    });

    const result = await useSerializedItemStore.getState().deleteSerializedItem(500);
    strictEqual(result, true);
    strictEqual(fetched, true);
  });
});
