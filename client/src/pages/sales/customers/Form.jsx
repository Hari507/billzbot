import SelectBox from "@/components/SelectBox";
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
  type = "text",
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
        type={type}
        value={value}
        onChange={onChange}
        inputMode={type === "tel" ? "tel" : undefined}
        maxLength={maxLength}
        placeholder={placeholder}
        className={fieldClass(error)}
      />
      <ErrorText message={error} />
    </div>
  );
}

function TextAreaField({ error, label, name, onChange, placeholder, value }) {
  return (
    <div>
      <label
        htmlFor={name}
        className="mb-1 block text-sm font-medium text-gray-700"
      >
        {label}
      </label>
      <textarea
        id={name}
        name={name}
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        rows={3}
        className={cn(fieldClass(error), "resize-none")}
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
      <div className="grid gap-4 sm:grid-cols-2">
        <TextField
          error={errors.firstName}
          label="First Name"
          name="firstName"
          value={formData.firstName}
          onChange={handleChange}
          placeholder="Jane"
        />

        <TextField
          error={errors.lastName}
          label="Last Name"
          name="lastName"
          value={formData.lastName}
          onChange={handleChange}
          placeholder="Doe"
        />
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <TextField
          error={errors.email}
          label="Email"
          name="email"
          type="email"
          value={formData.email}
          onChange={handleChange}
          placeholder="jane@example.com"
        />

        <TextField
          error={errors.phone}
          label="Phone"
          name="phone"
          type="tel"
          value={formData.phone}
          onChange={handleChange}
          maxLength={30}
          placeholder="+91 98765 43210"
        />
      </div>

      <div className="grid gap-4 sm:grid-cols-[minmax(0,1fr)_180px]">
        <TextField
          error={errors.taxNumber}
          label="Tax Number"
          name="taxNumber"
          value={formData.taxNumber}
          onChange={handleChange}
          placeholder="GSTIN987654"
        />

        <SelectBox
          error={errors.status}
          label="Status"
          name="status"
          value={formData.status}
          onChange={handleChange}
          options={[
            { value: "ACTIVE", label: "Active" },
            { value: "INACTIVE", label: "Inactive" },
          ]}
          placeholder="Select status"
          searchPlaceholder="Search status..."
        />
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <TextAreaField
          error={errors.shippingAddress}
          label="Shipping Address"
          name="shippingAddress"
          value={formData.shippingAddress}
          onChange={handleChange}
          placeholder="42 North Street"
        />

        <TextAreaField
          error={errors.billingAddress}
          label="Billing Address"
          name="billingAddress"
          value={formData.billingAddress}
          onChange={handleChange}
          placeholder="42 North Street"
        />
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
