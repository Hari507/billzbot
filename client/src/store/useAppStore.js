import { create } from "zustand";

const setupDetailsStorageKey = "setupDetails";
const setupCompletedStorageKey = "setupCompleted";
const apiConnectionStorageKey = "apiConnection";
export const counterNameStorageKey = "counterName";

function getStoredSetupDetails() {
  if (typeof window === "undefined") return [];

  try {
    const value = window.localStorage.getItem(setupDetailsStorageKey);
    const parsedValue = value ? JSON.parse(value) : [];

    return Array.isArray(parsedValue) ? parsedValue : [];
  } catch {
    return [];
  }
}

function setStoredSetupDetails(details) {
  if (typeof window === "undefined") return;

  window.localStorage.setItem(setupDetailsStorageKey, JSON.stringify(details));
}

function getStoredSetupCompleted() {
  if (typeof window === "undefined") return false;

  return window.localStorage.getItem(setupCompletedStorageKey) === "true";
}

function hasStoredApiConnection() {
  if (typeof window === "undefined") return false;

  try {
    const value = window.localStorage.getItem(apiConnectionStorageKey);
    const parsedValue = value ? JSON.parse(value) : null;

    return Boolean(parsedValue?.host && parsedValue?.port);
  } catch {
    return false;
  }
}

export function normalizeCounterName(value) {
  return String(value || "").trim();
}

export function getStoredCounterName() {
  if (typeof window === "undefined") return "";

  return normalizeCounterName(window.localStorage.getItem(counterNameStorageKey));
}

export function setStoredCounterName(counterName) {
  if (typeof window === "undefined") return;

  window.localStorage.setItem(
    counterNameStorageKey,
    normalizeCounterName(counterName),
  );
}

function hasStoredCounterName() {
  const counterName = getStoredCounterName();

  return /^[a-zA-Z0-9]{1,32}$/.test(counterName);
}

function setStoredSetupCompleted(isCompleted) {
  if (typeof window === "undefined") return;

  window.localStorage.setItem(
    setupCompletedStorageKey,
    isCompleted ? "true" : "false",
  );
}

const initialSetupDetails = getStoredSetupDetails();
const initialSetupCompleted =
  getStoredSetupCompleted() && hasStoredApiConnection() && hasStoredCounterName();

export const useAppStore = create((set) => ({
  name: "billzbot",
  isInitailSetup: !initialSetupCompleted,
  setupDetails: initialSetupDetails,
  getSetupDetails: getStoredSetupDetails,
  setSetupDetails: (details) => {
    setStoredSetupDetails(details);
    setStoredSetupCompleted(true);
    set({ isInitailSetup: false, setupDetails: details });
  },
  setCounterName: (counterName) => {
    setStoredCounterName(counterName);
  },
  setInitialSetup: (isInitialSetup) => {
    setStoredSetupCompleted(!isInitialSetup);
    set({ isInitailSetup: isInitialSetup });
  },
}));
