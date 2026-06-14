import { ArrowRight, CalendarDays, IndianRupee, Percent } from "lucide-react";
import ToggleField from "@/components/Toggle";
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

function NumberField({
  error,
  icon: Icon,
  label,
  name,
  onChange,
  placeholder,
  value,
}) {
  return (
    <div>
      <label
        htmlFor={name}
        className="mb-1 block text-sm font-medium text-gray-700"
      >
        {label}
      </label>
      <div className="relative">
        <Icon
          aria-hidden="true"
          className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-gray-400"
        />
        <input
          id={name}
          name={name}
          type="number"
          min="0"
          step="0.01"
          value={value}
          onChange={onChange}
          placeholder={placeholder}
          className={cn(fieldClass(error), "pl-9")}
        />
      </div>
      <ErrorText message={error} />
    </div>
  );
}

function toDateInputValue(date) {
  const offsetDate = new Date(date.getTime() - date.getTimezoneOffset() * 60000);
  return offsetDate.toISOString().slice(0, 10);
}

function DateRangePicker({ errors, formData, onChange }) {
  const setRange = (days) => {
    const start = new Date();
    const end = new Date(start);

    if (days === 0) {
      end.setHours(23, 59, 0, 0);
    } else {
      end.setDate(start.getDate() + days);
    }

    onChange({
      target: { name: "validFrom", value: toDateInputValue(start) },
    });
    onChange({
      target: { name: "validTo", value: toDateInputValue(end) },
    });
  };

  return (
    <div className="rounded-sm border border-gray-200 p-4">
      <div className="mb-3 flex items-center justify-between gap-3">
        <div className="flex items-center gap-2 text-sm font-medium text-gray-700">
          <CalendarDays aria-hidden="true" className="size-4 text-gray-400" />
          Validity Range
        </div>

        <div className="flex flex-wrap justify-end gap-2">
          {[
            { label: "Today", days: 0 },
            { label: "7 Days", days: 7 },
            { label: "30 Days", days: 30 },
          ].map((preset) => (
            <button
              key={preset.label}
              type="button"
              onClick={() => setRange(preset.days)}
              className="rounded-sm border border-gray-300 px-2.5 py-1 text-xs font-medium text-gray-700 hover:bg-gray-50"
            >
              {preset.label}
            </button>
          ))}
        </div>
      </div>

      <div className="grid gap-3 sm:grid-cols-[1fr_auto_1fr] sm:items-start">
        <div>
          <label
            htmlFor="validFrom"
            className="mb-1 block text-sm font-medium text-gray-700"
          >
            From
          </label>
          <input
            id="validFrom"
            name="validFrom"
            type="date"
            value={formData.validFrom}
            onChange={onChange}
            className={fieldClass(errors.validFrom)}
          />
          <ErrorText message={errors.validFrom} />
        </div>

        <ArrowRight
          aria-hidden="true"
          className="mt-8 hidden size-4 text-gray-400 sm:block"
        />

        <div>
          <label
            htmlFor="validTo"
            className="mb-1 block text-sm font-medium text-gray-700"
          >
            To
          </label>
          <input
            id="validTo"
            name="validTo"
            type="date"
            min={formData.validFrom || undefined}
            value={formData.validTo}
            onChange={onChange}
            className={fieldClass(errors.validTo)}
          />
          <ErrorText message={errors.validTo} />
        </div>
      </div>
    </div>
  );
}

const Form = ({
  handleSubmit,
  handleCancel,
  handleChange,
  formData,
  errors,
}) => {
  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label
            htmlFor="code"
            className="mb-1 block text-sm font-medium text-gray-700"
          >
            Code
          </label>
          <input
            id="code"
            name="code"
            type="text"
            value={formData.code}
            onChange={handleChange}
            placeholder="NEWYEAR10"
            className={cn(fieldClass(errors.code), "uppercase")}
          />
          <ErrorText message={errors.code} />
        </div>

        <div>
          <label
            htmlFor="name"
            className="mb-1 block text-sm font-medium text-gray-700"
          >
            Name
          </label>
          <input
            id="name"
            name="name"
            type="text"
            value={formData.name}
            onChange={handleChange}
            placeholder="New Year Sale"
            className={fieldClass(errors.name)}
          />
          <ErrorText message={errors.name} />
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <NumberField
          error={errors.discountValue}
          icon={Percent}
          label="Discount Value"
          name="discountValue"
          value={formData.discountValue}
          onChange={handleChange}
          placeholder={formData.discountType === "PERCENTAGE" ? "10" : "100"}
        />

        <NumberField
          error={errors.minInvoiceAmount}
          icon={IndianRupee}
          label="Min Invoice Amount"
          name="minInvoiceAmount"
          value={formData.minInvoiceAmount}
          onChange={handleChange}
          placeholder="0"
        />

        <NumberField
          error={errors.maxDiscountAmount}
          icon={IndianRupee}
          label="Max Discount Amount"
          name="maxDiscountAmount"
          value={formData.maxDiscountAmount}
          onChange={handleChange}
          placeholder="Optional"
        />
      </div>

      <div className="grid gap-4 sm:grid-cols-[minmax(0,2fr)_minmax(180px,1fr)]">
        <DateRangePicker
          errors={errors}
          formData={formData}
          onChange={handleChange}
        />
        <div>
          <label
            htmlFor="isActive"
            className="mb-1 block text-sm font-medium text-gray-700"
          >
            Status
          </label>
          <ToggleField
            label="Active"
            name="isActive"
            checked={Boolean(formData.isActive)}
            onChange={handleChange}
          />
        </div>
      </div>

      <div className="flex justify-end gap-3 pt-2">
        <button
          type="button"
          onClick={handleCancel}
          className="rounded-sm border border-gray-300 px-4 py-2 text-sm"
        >
          Cancel
        </button>

        <button
          type="submit"
          className="rounded-sm bg-gray-600 px-4 py-2 text-sm text-white"
        >
          Save
        </button>
      </div>
    </form>
  );
};

export default Form;
