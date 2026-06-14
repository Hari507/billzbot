import { create } from "zustand";
import { getPermissionNames } from "../lib/permissions.js";

const storedAccessToken =
  typeof localStorage !== "undefined" ? localStorage.getItem("accessToken") : null;

export const useAuthStore = create((set) => ({
  accessToken: storedAccessToken || null,
  isAuthenticated: !!storedAccessToken,
  permissions: [],
  profileLoaded: false,
  user: null,

  login: (accessToken, user = null) => {
    if (typeof localStorage !== "undefined") {
      localStorage.setItem("accessToken", accessToken);
    }
    set((state) => ({
      accessToken,
      isAuthenticated: true,
      permissions: user ? getPermissionNames(user) : state.permissions,
      profileLoaded: user ? true : state.profileLoaded,
      user: user || state.user,
    }));
  },

  setProfile: (profile) => {
    set({
      permissions: getPermissionNames(profile),
      profileLoaded: true,
      user: profile || null,
    });
  },

  hasPermission: (permission) => {
    if (!permission) return true;
    return useAuthStore.getState().permissions.includes(permission);
  },

  logout: () => {
    if (typeof localStorage !== "undefined") {
      localStorage.removeItem("accessToken");
    }
    set({
      accessToken: null,
      isAuthenticated: false,
      permissions: [],
      profileLoaded: false,
      user: null,
    });
  },
}));
