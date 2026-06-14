import assert from "node:assert/strict";
import { describe, it, beforeEach } from "node:test";
import { useToastStore, showSuccessToast, showErrorToast, showInfoToast } from "./useToastStore.js";

describe("useToastStore", () => {
  beforeEach(() => {
    useToastStore.setState({ toasts: [] });
  });

  it("should add and remove a toast", () => {
    const id = showSuccessToast("Success message");
    let state = useToastStore.getState();

    assert.equal(state.toasts.length, 1);
    assert.equal(state.toasts[0].message, "Success message");
    assert.equal(state.toasts[0].type, "success");

    useToastStore.getState().removeToast(id);
    state = useToastStore.getState();
    assert.equal(state.toasts.length, 0);
  });

  it("should create info and error toast types", () => {
    showInfoToast("Info message");
    showErrorToast("Error message");
    const state = useToastStore.getState();

    assert.equal(state.toasts.length, 2);
    assert.equal(state.toasts[0].type, "info");
    assert.equal(state.toasts[1].type, "error");
  });
});
