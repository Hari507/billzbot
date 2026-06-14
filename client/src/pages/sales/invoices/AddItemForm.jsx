import {
  NumberField,
  SelectField,
  useInventoryOptions,
} from "@/pages/inventory/sharedFields";

export default function AddItemForm({
  errors,
  excludedProductIds = [],
  formData,
  handleCancel,
  handleChange,
  handleSubmit,
  submitError,
}) {
  const { batchOptions, productOptions, productsById, warehouseOptions } =
    useInventoryOptions();
  const availableProductOptions = productOptions.filter(
    (option) => !excludedProductIds.map(String).includes(String(option.value)),
  );

  const handleProductChange = (event) => {
    const { value } = event.target;
    const product = productsById[value];

    handleChange(event);
    if (product) {
      handleChange({
        target: { name: "unitPrice", value: product.sellingPrice || "" },
      });
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      {submitError && (
        <div className="rounded-sm border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">
          {submitError}
        </div>
      )}

      <div className="grid gap-4 sm:grid-cols-2">
        <SelectField
          error={errors.productId}
          label="Product"
          name="productId"
          value={formData.productId}
          onChange={handleProductChange}
          options={availableProductOptions}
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

      <div className="grid gap-4 sm:grid-cols-3">
        <NumberField
          error={errors.quantity}
          label="Quantity"
          min="1"
          name="quantity"
          value={formData.quantity}
          onChange={handleChange}
          placeholder="1"
        />
        <NumberField
          error={errors.unitPrice}
          label="Unit Price"
          name="unitPrice"
          value={formData.unitPrice}
          onChange={handleChange}
          placeholder="Auto"
        />
        <SelectField
          error={errors.batchId}
          label="Batch"
          name="batchId"
          value={formData.batchId}
          onChange={handleChange}
          options={batchOptions}
          placeholder="No batch"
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
          Add
        </button>
      </div>
    </form>
  );
}
