import { create } from "zustand";
import api from "../api/axiosInstance.js";

export const useInventoryTransactionStore = create((set, get) => ({
  data: [],
  loading: false,
  error: null,

  search: "",
  page: 1,
  limit: 10,
  total: 0,
  totalPages: 0,

  setSearch: (search) => {
    set({ search, page: 1 });
    get().fetchInventoryTransactions();
  },

  setPage: (page) => {
    set({ page });
    get().fetchInventoryTransactions();
  },

  fetchInventoryTransactions: async () => {
    try {
      const { search, page, limit } = get();
      set({ loading: true, error: null });

      const response = await api.get("inventory-transactions", {
        params: { search, page, limit },
      });
      const result = response.data;

      set({
        data: result.data || [],
        page: result.pagination?.page || 1,
        limit: result.pagination?.limit || 10,
        total: result.pagination?.total || 0,
        totalPages: result.pagination?.totalPages || 0,
        loading: false,
      });
    } catch (error) {
      set({
        data: [],
        total: 0,
        totalPages: 0,
        error:
          error.response?.data?.message ||
          "Failed to fetch inventory transactions",
        loading: false,
      });
    }
  },
}));
