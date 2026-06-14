import { deepStrictEqual, strictEqual } from "node:assert";
import { describe, it, beforeEach } from "node:test";
import { useStockReservationStore } from "./useStockReservationStore.js";
import api from "../api/axiosInstance.js";

const sampleData = [{
  id: 100,
  sku: "ABC-123",
  product: "Widget",
  warehouse: "Main",
  reservedQuantity: 12,
  note: "Hold for restock",
}];

describe("useStockReservationStore", () => {
  beforeEach(() => {
    useStockReservationStore.setState({
      data: [],
      loading: false,
      error: null,
      search: "",
      page: 1,
      limit: 10,
      total: 0,
      totalPages: 0,
    });

    api.get = async () => ({ data: { data: sampleData, pagination: { page: 1, limit: 10, total: 1, totalPages: 1 } } });
    api.post = async () => ({ data: { message: "ok" } });
  });

  it("should fetch stock reservations and update state", async () => {
    const { fetchStockReservations } = useStockReservationStore.getState();

    await fetchStockReservations();

    const { data, page, total, totalPages, error, loading } = useStockReservationStore.getState();
    deepStrictEqual(data, sampleData);
    strictEqual(page, 1);
    strictEqual(total, 1);
    strictEqual(totalPages, 1);
    strictEqual(error, null);
    strictEqual(loading, false);
  });

  it("should update search and trigger fetchStockReservations", async () => {
    let fetchCalled = false;
    const originalFetch = useStockReservationStore.getState().fetchStockReservations;
    useStockReservationStore.setState({
      fetchStockReservations: async () => {
        fetchCalled = true;
        await originalFetch();
      },
    });

    await useStockReservationStore.getState().setSearch("widget");
    strictEqual(fetchCalled, true);
    strictEqual(useStockReservationStore.getState().search, "widget");
  });

  it("should update page and trigger fetchStockReservations", async () => {
    let fetchCalled = false;
    const originalFetch = useStockReservationStore.getState().fetchStockReservations;
    api.get = async () => ({
      data: {
        data: sampleData,
        pagination: { page: 2, limit: 10, total: 1, totalPages: 1 },
      },
    });

    useStockReservationStore.setState({
      fetchStockReservations: async () => {
        fetchCalled = true;
        await originalFetch();
      },
    });

    await useStockReservationStore.getState().setPage(2);
    strictEqual(fetchCalled, true);
    strictEqual(useStockReservationStore.getState().page, 2);
  });

  it("should release a reservation and refresh data", async () => {
    let getCalled = false;
    const originalFetch = useStockReservationStore.getState().fetchStockReservations;
    useStockReservationStore.setState({
      fetchStockReservations: async () => {
        getCalled = true;
        await originalFetch();
      },
    });

    const result = await useStockReservationStore.getState().releaseReservation(100);
    strictEqual(result, true);
    strictEqual(getCalled, true);
  });

  it("should consume a reservation and refresh data", async () => {
    let getCalled = false;
    const originalFetch = useStockReservationStore.getState().fetchStockReservations;
    useStockReservationStore.setState({
      fetchStockReservations: async () => {
        getCalled = true;
        await originalFetch();
      },
    });

    const result = await useStockReservationStore.getState().consumeReservation(100);
    strictEqual(result, true);
    strictEqual(getCalled, true);
  });

  it("should cancel a reservation and refresh data", async () => {
    let getCalled = false;
    const originalFetch = useStockReservationStore.getState().fetchStockReservations;
    useStockReservationStore.setState({
      fetchStockReservations: async () => {
        getCalled = true;
        await originalFetch();
      },
    });

    const result = await useStockReservationStore.getState().cancelReservation(100);
    strictEqual(result, true);
    strictEqual(getCalled, true);
  });
});
