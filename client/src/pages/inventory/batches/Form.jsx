import {
  SelectField,
  TextField,
  useInventoryOptions,
} from "../sharedFields";

export default function Form({
  errors,
  formData,
  handleCancel,
  handleChange,
  handleSubmit,
  submitError,
}) {
  const { productOptions } = useInventoryOptions();

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      {(submitError || errors._form) && (
        <div className="rounded-sm border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">
          {errors._form || submitError}
        </div>
      )}

      <div className="grid gap-4 sm:grid-cols-2">
        <SelectField
          error={errors.productId}
          label="Product"
          name="productId"
          value={formData.productId}
          onChange={handleChange}
          options={productOptions}
          placeholder="Select product"
        />

        <TextField
          error={errors.batchNumber}
          label="Batch Number"
          name="batchNumber"
          value={formData.batchNumber}
          maxLength={80}
          onChange={handleChange}
          placeholder="BATCH-2026-001"
        />
      </div>

      <TextField
        error={errors.batchBarcode}
        label="Batch Barcode"
        name="batchBarcode"
        value={formData.batchBarcode}
        maxLength={120}
        onChange={handleChange}
        placeholder="PB8901234567890"
      />

      <div className="grid gap-4 sm:grid-cols-2">
        <TextField
          error={errors.manufactureDate}
          label="Manufacture Date"
          name="manufactureDate"
          type="date"
          value={formData.manufactureDate}
          onChange={handleChange}
        />

        <TextField
          error={errors.expiryDate}
          label="Expiry Date"
          name="expiryDate"
          type="date"
          value={formData.expiryDate}
          onChange={handleChange}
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
}
