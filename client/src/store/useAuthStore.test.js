import assert from "node:assert/strict";
import { describe, it, beforeEach } from "node:test";
import { useAuthStore } from "./useAuthStore.js";

describe("useAuthStore", () => {
  beforeEach(() => {
    useAuthStore.setState({
      accessToken: null,
      isAuthenticated: false,
      permissions: [],
      profileLoaded: false,
      user: null,
    });
  });

  it("should log in and set authenticated state", () => {
    useAuthStore.getState().login("token123", { permissions: ["ADMIN"] });

    const state = useAuthStore.getState();
    assert.equal(state.accessToken, "token123");
    assert.equal(state.isAuthenticated, true);
    assert.deepEqual(state.permissions, ["ADMIN"]);
    assert.equal(state.profileLoaded, true);
  });

  it("should log out and clear authentication state", () => {
    useAuthStore.setState({ accessToken: "token123", isAuthenticated: true, permissions: ["ADMIN"], profileLoaded: true, user: { name: "Test" } });
    useAuthStore.getState().logout();

    const state = useAuthStore.getState();
    assert.equal(state.accessToken, null);
    assert.equal(state.isAuthenticated, false);
    assert.deepEqual(state.permissions, []);
    assert.equal(state.profileLoaded, false);
  });
});
