import { create } from "zustand";

const DEFAULT_DURATION = 4000;

export const useToastStore = create((set) => ({
  toasts: [],

  addToast: ({ message, type = "info", duration = DEFAULT_DURATION }) => {
    if (!message) return null;

    const id = `${Date.now()}-${Math.random().toString(36).slice(2)}`;
    set((state) => ({
      toasts: [
        ...state.toasts,
        {
          id,
          message,
          type,
          duration,
        },
      ],
    }));

    return id;
  },

  removeToast: (id) =>
    set((state) => ({
      toasts: state.toasts.filter((toast) => toast.id !== id),
    })),
}));

export function showToast(message, type = "info", options = {}) {
  return useToastStore.getState().addToast({
    message,
    type,
    duration: options.duration ?? DEFAULT_DURATION,
  });
}

export function showSuccessToast(message, options) {
  return showToast(message, "success", options);
}

export function showErrorToast(message, options) {
  return showToast(message, "error", options);
}

export function showInfoToast(message, options) {
  return showToast(message, "info", options);
}
