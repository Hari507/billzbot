import { useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  getStoredApiConnection,
  setStoredApiConnection,
  testApiHealth,
} from "@/api/axiosInstance";
import {
  getStoredCounterName,
  normalizeCounterName,
  setStoredCounterName,
  useAppStore,
} from "@/store/useAppStore";
import { useAuthStore } from "@/store/useAuthStore";
import { showErrorToast, showSuccessToast } from "@/store/useToastStore";

function normalizeHost(value) {
  return String(value || "")
    .trim()
    .replace(/^https?:\/\//i, "")
    .replace(/\/+$/, "");
}

function validateConnection(values) {
  const errors = {};
  const host = normalizeHost(values.host);
  const port = Number(values.port);

  if (!host) {
    errors.host = "Server host is required.";
  } else if (/\s/.test(host)) {
    errors.host = "Server host cannot contain spaces.";
  } else if (!/^[a-zA-Z0-9._-]+$/.test(host)) {
    errors.host = "Use a valid host, IP address, or localhost.";
  }

  if (!String(values.port || "").trim()) {
    errors.port = "Server port is required.";
  } else if (!Number.isInteger(port) || port < 1 || port > 65535) {
    errors.port = "Server port must be from 1 to 65535.";
  }

  return errors;
}

function validateCounterName(value) {
  const counterName = normalizeCounterName(value);

  if (!counterName) return "Counter name is required.";
  if (counterName.length > 32) return "Counter name cannot exceed 32 characters.";
  if (!/^[a-zA-Z0-9]+$/.test(counterName)) {
    return "Use letters and numbers only.";
  }

  return "";
}

function setupDetails(connection, counterName) {
  return [
    {
      key: "apiConnection",
      title: "API Connection",
      values: {
        host: normalizeHost(connection.host),
        port: String(connection.port).trim(),
      },
    },
    {
      key: "counterName",
      title: "Counter",
      values: {
        name: normalizeCounterName(counterName),
      },
    },
  ];
}

export default function StepScreen() {
  const navigate = useNavigate();
  const setSetupDetails = useAppStore((state) => state.setSetupDetails);
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
  const [step, setStep] = useState("apiConnection");
  const [connectionValues, setConnectionValues] = useState(() =>
    getStoredApiConnection(),
  );
  const [savedConnection, setSavedConnection] = useState(() =>
    getStoredApiConnection(),
  );
  const [counterName, setCounterName] = useState(() => getStoredCounterName());
  const [errors, setErrors] = useState({});
  const [statusMessage, setStatusMessage] = useState("");
  const [isSaving, setIsSaving] = useState(false);

  function updateField(field, value) {
    setConnectionValues((currentValues) => ({
      ...currentValues,
      [field]: value,
    }));
    setErrors((currentErrors) => ({
      ...currentErrors,
      [field]: "",
    }));
    setStatusMessage("");
  }

  function updateCounterName(value) {
    setCounterName(value);
    setErrors((currentErrors) => ({
      ...currentErrors,
      counterName: "",
    }));
    setStatusMessage("");
  }

  async function handleConnectionSubmit(event) {
    event.preventDefault();

    const nextErrors = validateConnection(connectionValues);
    setErrors(nextErrors);

    if (Object.keys(nextErrors).length > 0) return;

    const connection = {
      host: normalizeHost(connectionValues.host),
      port: String(connectionValues.port).trim(),
    };
    setIsSaving(true);
    setStatusMessage("Checking API connection...");

    try {
      await testApiHealth(connection);

      setStoredApiConnection(connection);
      setSavedConnection(connection);
      setStep("counterName");
      showSuccessToast("API connection saved.");
      setStatusMessage("");
    } catch (error) {
      const message =
        error.response?.data?.message ||
        "Could not connect to the API server. Check the host and port.";
      setStatusMessage("");
      showErrorToast(message);
    } finally {
      setIsSaving(false);
    }
  }

  function handleCounterSubmit(event) {
    event.preventDefault();

    const counterNameError = validateCounterName(counterName);
    if (counterNameError) {
      setErrors({ counterName: counterNameError });
      return;
    }

    const normalizedCounterName = normalizeCounterName(counterName);
    setStoredCounterName(normalizedCounterName);
    setSetupDetails(setupDetails(savedConnection, normalizedCounterName));
    showSuccessToast("Counter name saved.");
    navigate(isAuthenticated ? "/" : "/login", { replace: true });
  }

  const isConnectionStep = step === "apiConnection";

  return (
    <main className="flex min-h-screen items-center justify-center bg-[#f7f4ee] px-4 py-8 font-sans text-[#17212b] antialiased sm:px-6 lg:px-8">
      <section className="grid w-full max-w-2xl overflow-hidden rounded-md bg-white shadow-[0_24px_80px_rgba(23,33,43,0.16)] ">
        <section className="flex flex-col p-5 sm:p-8 lg:p-10">
          <div className="border-b border-[#17212b]/10 pb-5">
            <p className="text-sm font-semibold uppercase tracking-[0.18em] text-[#0f766e]">
              Step {isConnectionStep ? "1" : "2"} of 2
            </p>
            <h2 className="mt-2 text-2xl font-semibold tracking-normal text-[#17212b] sm:text-3xl">
              {isConnectionStep ? "API Connection" : "Counter Name"}
            </h2>
          </div>

          {isConnectionStep ? (
            <form className="flex flex-1 flex-col" onSubmit={handleConnectionSubmit}>
              <div className="grid flex-1 content-start gap-5 py-7 sm:grid-cols-2">
                <label className="block" htmlFor="api-host">
                  <span className="text-sm font-semibold text-[#17212b]/70">
                    Server Host
                  </span>
                  <input
                    id="api-host"
                    className={`mt-2 h-12 w-full rounded-md border bg-[#f7f4ee]/[.55] px-4 text-sm font-medium text-[#17212b] outline-none transition placeholder:text-[#17212b]/[.35] focus:bg-white focus:ring-4 ${
                      errors.host
                        ? "border-[#e56a54] focus:border-[#e56a54] focus:ring-[#e56a54]/10"
                        : "border-[#17212b]/[.12] focus:border-[#0f766e] focus:ring-[#0f766e]/10"
                    }`}
                    type="text"
                    placeholder="localhost"
                    autoComplete="off"
                    value={connectionValues.host}
                    aria-invalid={Boolean(errors.host)}
                    aria-describedby={errors.host ? "api-host-error" : undefined}
                    onChange={(event) => updateField("host", event.target.value)}
                  />
                  {errors.host ? (
                    <span
                      id="api-host-error"
                      className="mt-1.5 block text-sm font-medium text-[#b23b2f]"
                    >
                      {errors.host}
                    </span>
                  ) : null}
                </label>

                <label className="block" htmlFor="api-port">
                  <span className="text-sm font-semibold text-[#17212b]/70">
                    Server Port
                  </span>
                  <input
                    id="api-port"
                    className={`mt-2 h-12 w-full rounded-md border bg-[#f7f4ee]/[.55] px-4 text-sm font-medium text-[#17212b] outline-none transition placeholder:text-[#17212b]/[.35] focus:bg-white focus:ring-4 ${
                      errors.port
                        ? "border-[#e56a54] focus:border-[#e56a54] focus:ring-[#e56a54]/10"
                        : "border-[#17212b]/[.12] focus:border-[#0f766e] focus:ring-[#0f766e]/10"
                    }`}
                    type="number"
                    placeholder="3001"
                    inputMode="numeric"
                    min="1"
                    max="65535"
                    value={connectionValues.port}
                    aria-invalid={Boolean(errors.port)}
                    aria-describedby={errors.port ? "api-port-error" : undefined}
                    onChange={(event) => updateField("port", event.target.value)}
                  />
                  {errors.port ? (
                    <span
                      id="api-port-error"
                      className="mt-1.5 block text-sm font-medium text-[#b23b2f]"
                    >
                      {errors.port}
                    </span>
                  ) : null}
                </label>

                {statusMessage ? (
                  <div className="rounded-md border border-[#0f766e]/25 bg-[#0f766e]/10 px-4 py-3 text-sm font-semibold text-[#0f766e] sm:col-span-2">
                    {statusMessage}
                  </div>
                ) : null}
              </div>

              <div className="mt-auto flex justify-end border-t border-[#17212b]/10 pt-5">
                <button
                  className="inline-flex h-12 items-center justify-center rounded-md bg-[#17212b] px-6 text-sm font-semibold text-white transition hover:bg-[#0f766e] disabled:cursor-wait disabled:opacity-70"
                  disabled={isSaving}
                  type="submit"
                >
                  {isSaving ? "Checking..." : "Save connection"}
                </button>
              </div>
            </form>
          ) : (
            <form className="flex flex-1 flex-col" onSubmit={handleCounterSubmit}>
              <div className="grid flex-1 content-start gap-5 py-7">
                <label className="block" htmlFor="counter-name">
                  <span className="text-sm font-semibold text-[#17212b]/70">
                    Counter Name
                  </span>
                  <input
                    id="counter-name"
                    className={`mt-2 h-12 w-full rounded-md border bg-[#f7f4ee]/[.55] px-4 text-sm font-medium text-[#17212b] outline-none transition placeholder:text-[#17212b]/[.35] focus:bg-white focus:ring-4 ${
                      errors.counterName
                        ? "border-[#e56a54] focus:border-[#e56a54] focus:ring-[#e56a54]/10"
                        : "border-[#17212b]/[.12] focus:border-[#0f766e] focus:ring-[#0f766e]/10"
                    }`}
                    type="text"
                    placeholder="Counter1"
                    autoComplete="off"
                    minLength={1}
                    maxLength={32}
                    pattern="[A-Za-z0-9]+"
                    value={counterName}
                    aria-invalid={Boolean(errors.counterName)}
                    aria-describedby={
                      errors.counterName ? "counter-name-error" : undefined
                    }
                    onChange={(event) => updateCounterName(event.target.value)}
                  />
                  {errors.counterName ? (
                    <span
                      id="counter-name-error"
                      className="mt-1.5 block text-sm font-medium text-[#b23b2f]"
                    >
                      {errors.counterName}
                    </span>
                  ) : null}
                </label>
              </div>

              <div className="mt-auto flex justify-between gap-3 border-t border-[#17212b]/10 pt-5">
                <button
                  className="inline-flex h-12 items-center justify-center rounded-md border border-[#17212b]/15 px-6 text-sm font-semibold text-[#17212b] transition hover:border-[#0f766e] hover:text-[#0f766e]"
                  type="button"
                  onClick={() => {
                    setErrors({});
                    setStatusMessage("");
                    setStep("apiConnection");
                  }}
                >
                  Back
                </button>
                <button
                  className="inline-flex h-12 items-center justify-center rounded-md bg-[#17212b] px-6 text-sm font-semibold text-white transition hover:bg-[#0f766e]"
                  type="submit"
                >
                  Save counter
                </button>
              </div>
            </form>
          )}
        </section>
      </section>
    </main>
  );
}
