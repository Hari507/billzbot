import { forwardRef, useImperativeHandle, useState } from "react";
import { X } from "lucide-react";
import { cn } from "@/lib/utils";

const Modal = forwardRef(function Modal(
  { title, children, onClose, footer, size, defaultOpen = false },
  ref,
) {
  const [isOpen, setIsOpen] = useState(defaultOpen);

  function open() {
    setIsOpen(true);
  }

  function close() {
    setIsOpen(false);
    onClose?.();
  }

  useImperativeHandle(ref, () => ({
    open,
    close,
  }));

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 px-4">
      <div
        className={cn("w-full bg-white shadow-xl", size ? size : "max-w-2xl")}
      >
        <div className="flex items-center justify-between border-b border-gray-200 px-5 py-4">
          <h2 className="text-lg font-semibold text-gray-900">{title}</h2>

          <button
            type="button"
            onClick={close}
            className="p-1 text-gray-500 hover:bg-gray-100 hover:text-gray-700"
            aria-label="Close modal"
          >
            <X size={20} />
          </button>
        </div>

        <div className="px-5 py-4 text-sm text-gray-600">{children}</div>

        {footer && (
          <div className="flex justify-end gap-3 border-t border-gray-200 px-5 py-4">
            {footer}
          </div>
        )}
      </div>
    </div>
  );
});

export default Modal;
