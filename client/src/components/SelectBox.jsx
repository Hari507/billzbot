import { useState, useEffect, useRef } from "react";
import { cn } from "@/lib/utils";

const fieldClass = (hasError) =>
  cn(
    "w-full rounded-sm border px-3 py-2 text-sm outline-none focus:ring-2",
    hasError
      ? "border-red-500 focus:border-red-500 focus:ring-red-500/20"
      : "border-gray-300 focus:border-blue-500 focus:ring-blue-500/20",
  );

function ErrorText({ message }) {
  if (!message) return null;
  return <p className="mt-1 text-sm text-red-600">{message}</p>;
}

function SelectBox({
  error,
  label,
  name,
  onChange,
  options = [],
  placeholder,
  search,
  searchPlaceholder,
  setSearch,
  value,
  onSelect,
}) {
  const [open, setOpen] = useState(false);
  const [internalSearch, setInternalSearch] = useState("");
  const containerRef = useRef(null);
  const activeSearch = search ?? internalSearch;
  const updateSearch = setSearch ?? setInternalSearch;
  const normalizedSearch = activeSearch.trim().toLowerCase();
  const filteredOptions = options.filter((option) =>
    String(option.label).toLowerCase().includes(normalizedSearch),
  );
  const selectedOption = options.find(
    (option) => String(option.value) === String(value),
  );
  const displayValue = open ? activeSearch : selectedOption?.label || "";

  useEffect(() => {
    function handleClickOutside(event) {
      if (
        containerRef.current &&
        !containerRef.current.contains(event.target)
      ) {
        setOpen(false);
        updateSearch("");
      }
    }

    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [updateSearch]);

  const handleSelect = (option) => {
    if (onSelect) {
      onSelect(option);
    } else {
      onChange({ target: { name, value: String(option.value) } });
    }
    updateSearch("");
    setOpen(false);
  };

  return (
    <div ref={containerRef} className="relative">
      <label
        htmlFor={name}
        className="mb-1 block text-sm font-medium text-gray-700"
      >
        {label}
      </label>
      <input
        id={name}
        type="search"
        name={name}
        autoComplete="off"
        value={displayValue}
        onChange={(event) => {
          updateSearch(event.target.value);
          setOpen(true);
        }}
        onFocus={() => {
          updateSearch("");
          setOpen(true);
        }}
        placeholder={
          options.length === 0
            ? "No options available"
            : searchPlaceholder || placeholder
        }
        className={fieldClass(error)}
        disabled={options.length === 0}
      />
      {open && options.length > 0 && (
        <div className="absolute z-30 mt-1 max-h-56 w-full overflow-y-auto rounded-sm border border-gray-200 bg-white py-1 shadow-lg">
          {filteredOptions.length === 0 ? (
            <div className="px-3 py-2 text-sm text-gray-500">No matches</div>
          ) : (
            filteredOptions.map((option) => {
              const selected = String(option.value) === String(value);

              return (
                <button
                  key={option.value}
                  type="button"
                  onClick={() => handleSelect(option)}
                  className={cn(
                    "block w-full px-3 py-2 text-left text-sm hover:bg-gray-100",
                    selected
                      ? "bg-gray-100 font-medium text-gray-900"
                      : "text-gray-700",
                  )}
                >
                  {option.label}
                </button>
              );
            })
          )}
        </div>
      )}
      <ErrorText message={error} />
      {!value && options.length > 0 && (
        <p className="mt-1 text-xs text-gray-500">{placeholder}</p>
      )}
    </div>
  );
}

export default SelectBox;
