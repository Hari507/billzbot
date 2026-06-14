import {
  SelectField,
  TextField,
  useInventoryOptions,
} from "../sharedFields";

const STATUS_OPTIONS = [
  { value: "AVAILABLE", label: "Available" },
  { value: "RESERVED", label: "Reserved" },
  { value: "SOLD", label: "Sold" },
  { value: "DAMAGED", label: "Damaged" },
  { value: "RETURNED", label: "Returned" },
];

export default function Form({
  errors,
  formData,
  handleCancel,
  handleChange,
  handleSubmit,
}) {
  const { batchOptions, productOptions, warehouseOptions } =
    useInventoryOptions();

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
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

        <SelectField
          error={errors.warehouseId}
          label="Warehouse"
          name="warehouseId"
          value={formData.warehouseId}
          onChange={handleChange}
          options={warehouseOptions}
          placeholder="Select warehouse"
        />
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <SelectField
          error={errors.batchId}
          label="Batch"
          name="batchId"
          value={formData.batchId}
          onChange={handleChange}
          options={batchOptions}
          placeholder="No batch"
        />

        <SelectField
          error={errors.status}
          label="Status"
          name="status"
          value={formData.status}
          onChange={handleChange}
          options={STATUS_OPTIONS}
        />
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <TextField
          error={errors.serialNumber}
          label="Serial Number"
          name="serialNumber"
          value={formData.serialNumber}
          maxLength={120}
          onChange={handleChange}
          placeholder="SN-000001"
        />

        <TextField
          error={errors.serialBarcode}
          label="Serial Barcode"
          name="serialBarcode"
          value={formData.serialBarcode}
          maxLength={120}
          onChange={handleChange}
          placeholder="SBC-000001"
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
