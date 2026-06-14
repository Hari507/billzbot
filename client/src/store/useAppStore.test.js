import assert from "node:assert/strict";
import { describe, it, before, after } from "node:test";

function createLocalStorageMock(initial = {}) {
  const store = { ...initial };
  return {
    getItem(key) {
      return Object.prototype.hasOwnProperty.call(store, key) ? store[key] : null;
    },
    setItem(key, value) {
      store[key] = String(value);
    },
    removeItem(key) {
      delete store[key];
    },
    clear() {
      Object.keys(store).forEach((key) => delete store[key]);
    },
  };
}

describe("useAppStore", () => {
  let storeModule;

  before(async () => {
    global.window = {
      localStorage: createLocalStorageMock({
        setupDetails: JSON.stringify([{ step: 1 }]),
        setupCompleted: "true",
        apiConnection: JSON.stringify({ host: "localhost", port: "3000" }),
        counterName: "Counter1",
      }),
    };

    storeModule = await import("./useAppStore.js");
  });

  after(() => {
    delete global.window;
  });

  it("should normalize counter names", () => {
    assert.equal(storeModule.normalizeCounterName("  counter A  "), "counter A");
    assert.equal(storeModule.normalizeCounterName(""), "");
  });

  it("should read stored counter name", () => {
    assert.equal(storeModule.getStoredCounterName(), "Counter1");
  });

  it("should set up details and clear initial setup", () => {
    const { useAppStore } = storeModule;
    useAppStore.getState().setSetupDetails([{ step: 2 }]);

    const state = useAppStore.getState();
    assert.equal(state.isInitailSetup, false);
    assert.deepEqual(state.setupDetails, [{ step: 2 }]);
    assert.equal(window.localStorage.getItem("setupDetails"), JSON.stringify([{ step: 2 }]));
    assert.equal(window.localStorage.getItem("setupCompleted"), "true");
  });

  it("should toggle initial setup state", () => {
    const { useAppStore } = storeModule;
    useAppStore.getState().setInitialSetup(true);

    assert.equal(useAppStore.getState().isInitailSetup, true);
    assert.equal(window.localStorage.getItem("setupCompleted"), "false");

    useAppStore.getState().setInitialSetup(false);
    assert.equal(useAppStore.getState().isInitailSetup, false);
    assert.equal(window.localStorage.getItem("setupCompleted"), "true");
  });
});
