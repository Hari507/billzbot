import { cn } from "@/lib/utils";

const ToggleField = ({ label, name, checked, onChange }) => {
  return (
    <button
      type="button"
      aria-pressed={checked}
      onClick={() => onChange({ target: { name, value: !checked } })}
      className={cn(
        "flex h-10 items-center justify-between rounded-sm border px-3 text-sm font-medium transition",
        checked
          ? "border-green-200 bg-green-50 text-green-700"
          : "border-gray-300 bg-white text-gray-600 hover:bg-gray-50",
      )}
    >
      <span>{label}</span>
      <span
        className={cn(
          "relative ml-3 h-5 w-9 rounded-full transition",
          checked ? "bg-green-600" : "bg-gray-300",
        )}
      >
        <span
          className={cn(
            "absolute top-0.5 h-4 w-4 rounded-full bg-white transition",
            checked ? "left-4" : "left-0.5",
          )}
        />
      </span>
    </button>
  );
};

export default ToggleField;
