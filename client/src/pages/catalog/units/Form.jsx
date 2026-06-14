import SelectBox from "@/components/SelectBox";

const Form = ({
  handleSubmit,
  handleCancel,
  handleChange,
  formData,
  errors,
}) => {
  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <label htmlFor="name" className="mb-1 block text-sm font-medium text-gray-700">
          Name
        </label>
        <input
          id="name"
          name="name"
          type="text"
          value={formData.name}
          onChange={handleChange}
          placeholder="Piece"
          className={`w-full rounded-sm border px-3 py-2 text-sm outline-none focus:ring-2 ${
            errors.name
              ? "border-red-500 focus:border-red-500 focus:ring-red-500/20"
              : "border-gray-300 focus:border-blue-500 focus:ring-blue-500/20"
          }`}
        />
        {errors.name && <p className="mt-1 text-sm text-red-600">{errors.name}</p>}
      </div>

      <div>
        <label htmlFor="code" className="mb-1 block text-sm font-medium text-gray-700">
          Code
        </label>
        <input
          id="code"
          name="code"
          type="text"
          value={formData.code}
          onChange={handleChange}
          placeholder="PIECE"
          className={`w-full rounded-sm border px-3 py-2 text-sm uppercase outline-none focus:ring-2 ${
            errors.code
              ? "border-red-500 focus:border-red-500 focus:ring-red-500/20"
              : "border-gray-300 focus:border-blue-500 focus:ring-blue-500/20"
          }`}
        />
        {errors.code && <p className="mt-1 text-sm text-red-600">{errors.code}</p>}
      </div>

      <div>
        <label htmlFor="description" className="mb-1 block text-sm font-medium text-gray-700">
          Description
        </label>
        <textarea
          id="description"
          name="description"
          value={formData.description}
          onChange={handleChange}
          placeholder="Piece unit"
          rows={4}
          className="w-full resize-none rounded-sm border border-gray-300 px-3 py-2 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20"
        />
      </div>

      <SelectBox
        label="Status"
        name="isActive"
        value={String(formData.isActive)}
        onChange={handleChange}
        options={[
          { value: "true", label: "Active" },
          { value: "false", label: "Inactive" },
        ]}
        placeholder="Select status"
        searchPlaceholder="Search status..."
      />

      <div className="flex justify-end gap-3 pt-2">
        <button type="button" onClick={handleCancel} className="rounded-sm border border-gray-300 px-4 py-2 text-sm">
          Cancel
        </button>
        <button type="submit" className="rounded-sm bg-gray-600 px-4 py-2 text-sm text-white">
          Save
        </button>
      </div>
    </form>
  );
};

export default Form;
