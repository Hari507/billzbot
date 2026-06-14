import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { AlertCircle, X } from "lucide-react";

const AlertContext = createContext(null);

export function AlertProvider({ children }) {
  const [alertState, setAlertState] = useState(null);
  const [confirmState, setConfirmState] = useState(null);
  const confirmResolver = useRef(null);

  const showAlert = useCallback((message, options = {}) => {
    setAlertState({
      title: options.title || "Alert",
      message: String(message ?? ""),
      actionLabel: options.actionLabel || "OK",
    });
  }, []);

  const closeAlert = useCallback(() => {
    setAlertState(null);
  }, []);

  const showConfirm = useCallback((message, options = {}) => {
    return new Promise((resolve) => {
      confirmResolver.current = resolve;
      setConfirmState({
        title: options.title || "Confirm action",
        message: String(message ?? ""),
        cancelLabel: options.cancelLabel || "Cancel",
        confirmLabel: options.confirmLabel || "Confirm",
      });
    });
  }, []);

  const closeConfirm = useCallback((result) => {
    confirmResolver.current?.(result);
    confirmResolver.current = null;
    setConfirmState(null);
  }, []);

  useEffect(() => {
    const nativeAlert = window.alert;
    window.alert = (message) => {
      showAlert(message);
    };

    return () => {
      window.alert = nativeAlert;
    };
  }, [showAlert]);

  const value = useMemo(
    () => ({ showAlert, showConfirm }),
    [showAlert, showConfirm],
  );

  return (
    <AlertContext.Provider value={value}>
      {children}

      {alertState && (
        <div
          className="fixed inset-0 z-[70] flex items-center justify-center bg-gray-950/50 px-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="app-alert-title"
        >
          <div className="w-full max-w-sm rounded-sm bg-white shadow-xl">
            <div className="flex items-start gap-3 border-b border-gray-200 px-5 py-4">
              <div className="mt-0.5 rounded-sm bg-amber-50 p-2 text-amber-600">
                <AlertCircle size={20} />
              </div>

              <div className="min-w-0 flex-1">
                <h2
                  id="app-alert-title"
                  className="text-base font-semibold text-gray-900"
                >
                  {alertState.title}
                </h2>
                <p className="mt-1 text-sm leading-6 text-gray-600">
                  {alertState.message}
                </p>
              </div>

              <button
                type="button"
                onClick={closeAlert}
                className="p-1 text-gray-500 hover:bg-gray-100 hover:text-gray-700"
                aria-label="Close alert"
              >
                <X size={18} />
              </button>
            </div>

            <div className="flex justify-end px-5 py-4">
              <button
                type="button"
                onClick={closeAlert}
                className="rounded-sm bg-gray-900 px-4 py-2 text-sm font-medium text-white hover:bg-gray-800"
              >
                {alertState.actionLabel}
              </button>
            </div>
          </div>
        </div>
      )}

      {confirmState && (
        <div
          className="fixed inset-0 z-[70] flex items-center justify-center bg-gray-950/50 px-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="app-confirm-title"
        >
          <div className="w-full max-w-sm rounded-sm bg-white shadow-xl">
            <div className="flex items-start gap-3 border-b border-gray-200 px-5 py-4">
              <div className="mt-0.5 rounded-sm bg-red-50 p-2 text-red-600">
                <AlertCircle size={20} />
              </div>

              <div className="min-w-0 flex-1">
                <h2
                  id="app-confirm-title"
                  className="text-base font-semibold text-gray-900"
                >
                  {confirmState.title}
                </h2>
                <p className="mt-1 text-sm leading-6 text-gray-600">
                  {confirmState.message}
                </p>
              </div>

              <button
                type="button"
                onClick={() => closeConfirm(false)}
                className="p-1 text-gray-500 hover:bg-gray-100 hover:text-gray-700"
                aria-label="Close confirmation"
              >
                <X size={18} />
              </button>
            </div>

            <div className="flex justify-end gap-3 px-5 py-4">
              <button
                type="button"
                onClick={() => closeConfirm(false)}
                className="rounded-sm border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50"
              >
                {confirmState.cancelLabel}
              </button>

              <button
                type="button"
                onClick={() => closeConfirm(true)}
                className="rounded-sm bg-red-600 px-4 py-2 text-sm font-medium text-white hover:bg-red-700"
              >
                {confirmState.confirmLabel}
              </button>
            </div>
          </div>
        </div>
      )}
    </AlertContext.Provider>
  );
}

export function useAlert() {
  const context = useContext(AlertContext);

  if (!context) {
    throw new Error("useAlert must be used inside AlertProvider.");
  }

  return context.showAlert;
}

export function useConfirm() {
  const context = useContext(AlertContext);

  if (!context) {
    throw new Error("useConfirm must be used inside AlertProvider.");
  }

  return context.showConfirm;
}
