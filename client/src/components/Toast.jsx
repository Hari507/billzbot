import { useCallback, useEffect, useRef, useState } from "react";
import { X } from "lucide-react";

export default function Toast({
  message,
  type = "success",
  duration = 4000,
  onClose,
}) {
  const [visible, setVisible] = useState(false);
  const [shouldRender, setShouldRender] = useState(true);
  const closeTimerRef = useRef(null);
  const exitTimerRef = useRef(null);

  const typeClasses = {
    success:
      "border-green-200 bg-green-50 text-green-800 dark:border-green-500/20 dark:bg-green-500/10 dark:text-green-300",
    error:
      "border-red-200 bg-red-50 text-red-800 dark:border-red-500/20 dark:bg-red-500/10 dark:text-red-300",
    info: "border-blue-200 bg-blue-50 text-blue-800 dark:border-blue-500/20 dark:bg-blue-500/10 dark:text-blue-300",
  };

  const close = useCallback(() => {
    setVisible(false);

    window.clearTimeout(closeTimerRef.current);
    window.clearTimeout(exitTimerRef.current);

    exitTimerRef.current = window.setTimeout(() => {
      setShouldRender(false);
      onClose?.();
    }, 300);
  }, [onClose]);

  useEffect(() => {
    const enterTimer = window.setTimeout(() => {
      setVisible(true);
    }, 20);

    if (duration > 0) {
      closeTimerRef.current = window.setTimeout(close, duration);
    }

    return () => {
      window.clearTimeout(enterTimer);
      window.clearTimeout(closeTimerRef.current);
      window.clearTimeout(exitTimerRef.current);
    };
  }, [close, duration]);

  if (!shouldRender) return null;

  return (
    <div
      className={`flex w-full origin-top-right items-center gap-3 rounded-sm border px-4 py-3 text-sm shadow-lg
      transition-all duration-300 ease-out will-change-transform
      ${typeClasses[type] ?? typeClasses.info}
      ${
        visible
          ? "translate-y-0 scale-100 opacity-100"
          : "-translate-y-2 scale-95 opacity-0"
      }`}
    >
      <span className="flex-1">{message}</span>

      <button
        type="button"
        onClick={close}
        className="ml-auto shrink-0 font-medium opacity-70 transition hover:opacity-100"
        aria-label="Close toast"
      >
        <X size={20} />
      </button>
    </div>
  );
}
