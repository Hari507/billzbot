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

function TextField({
  error,
  label,
  maxLength,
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
      <input
        id={name}
        name={name}
        type="text"
        value={value}
        maxLength={maxLength}
        onChange={onChange}
        placeholder={placeholder}
        className={fieldClass(error)}
      />
      <ErrorText message={error} />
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
      <div className="grid gap-4 sm:grid-cols-[180px_minmax(0,1fr)]">
        <TextField
          error={errors.code}
          label="Code"
          name="code"
          value={formData.code}
          maxLength={30}
          onChange={handleChange}
          placeholder="MAIN"
        />

        <TextField
          error={errors.name}
          label="Name"
          name="name"
          value={formData.name}
          maxLength={120}
          onChange={handleChange}
          placeholder="Main Warehouse"
        />
      </div>

      <div className="grid gap-4 sm:grid-cols-[minmax(0,1fr)_180px]">
        <TextField
          error={errors.location}
          label="Location"
          name="location"
          value={formData.location}
          maxLength={255}
          onChange={handleChange}
          placeholder="Chennai"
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
          <ErrorText message={errors.isActive} />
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
