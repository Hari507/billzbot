import { create } from "zustand";
import api from "../api/axiosInstance.js";

export const useStockReservationStore = create((set, get) => ({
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
    get().fetchStockReservations();
  },

  setPage: (page) => {
    set({ page });
    get().fetchStockReservations();
  },

  fetchStockReservations: async () => {
    try {
      const { search, page, limit } = get();
      set({ loading: true, error: null });

      const response = await api.get("stock-reservations", {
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
          error.response?.data?.message || "Failed to fetch stock reservations",
        loading: false,
      });
    }
  },

  releaseReservation: async (id) => {
    try {
      await api.post(`stock-reservations/${id}/release`);
      await get().fetchStockReservations();
      return true;
    } catch (error) {
      set({
        error:
          error.response?.data?.message || "Failed to release reservation",
      });
      return false;
    }
  },

  consumeReservation: async (id) => {
    try {
      await api.post(`stock-reservations/${id}/consume`);
      await get().fetchStockReservations();
      return true;
    } catch (error) {
      set({
        error:
          error.response?.data?.message || "Failed to consume reservation",
      });
      return false;
    }
  },

  cancelReservation: async (id) => {
    try {
      await api.post(`stock-reservations/${id}/cancel`);
      await get().fetchStockReservations();
      return true;
    } catch (error) {
      set({
        error: error.response?.data?.message || "Failed to cancel reservation",
      });
      return false;
    }
  },
}));
