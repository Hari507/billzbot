import { deepStrictEqual, strictEqual } from "node:assert";
import { describe, it, beforeEach } from "node:test";
import api from "../api/axiosInstance.js";
import { useInventoryTransactionStore } from "./useInventoryTransactionStore.js";

const sampleTransactions = [
  { id: 1, productId: 2, quantity: 10, type: "ADJUST" },
];

describe("useInventoryTransactionStore", () => {
  beforeEach(() => {
    useInventoryTransactionStore.setState({
      data: [],
      loading: false,
      error: null,
      search: "",
      page: 1,
      limit: 10,
      total: 0,
      totalPages: 0,
    });

    api.get = async () => ({
      data: {
        data: sampleTransactions,
        pagination: { page: 1, limit: 10, total: 1, totalPages: 1 },
      },
    });
  });

  it("should fetch inventory transactions and update state", async () => {
    await useInventoryTransactionStore.getState().fetchInventoryTransactions();

    const { data, page, total, totalPages, error, loading } = useInventoryTransactionStore.getState();
    deepStrictEqual(data, sampleTransactions);
    strictEqual(page, 1);
    strictEqual(total, 1);
    strictEqual(totalPages, 1);
    strictEqual(error, null);
    strictEqual(loading, false);
  });

  it("should update search and trigger fetchInventoryTransactions", async () => {
    let called = false;
    const originalFetch = useInventoryTransactionStore.getState().fetchInventoryTransactions;
    useInventoryTransactionStore.setState({
      fetchInventoryTransactions: async () => {
        called = true;
        await originalFetch();
      },
    });

    await useInventoryTransactionStore.getState().setSearch("query");
    strictEqual(called, true);
    strictEqual(useInventoryTransactionStore.getState().search, "query");
  });

  it("should update page and trigger fetchInventoryTransactions", async () => {
    let called = false;
    api.get = async () => ({
      data: {
        data: sampleTransactions,
        pagination: { page: 2, limit: 10, total: 1, totalPages: 1 },
      },
    });

    const originalFetch = useInventoryTransactionStore.getState().fetchInventoryTransactions;
    useInventoryTransactionStore.setState({
      fetchInventoryTransactions: async () => {
        called = true;
        await originalFetch();
      },
    });

    await useInventoryTransactionStore.getState().setPage(2);
    strictEqual(called, true);
    strictEqual(useInventoryTransactionStore.getState().page, 2);
  });
});
