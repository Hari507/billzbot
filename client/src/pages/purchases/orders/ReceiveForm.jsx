import {
  ErrorText,
  NumberField,
  SelectField,
  useInventoryOptions,
} from "@/pages/inventory/sharedFields";

export default function ReceiveForm({
  errors,
  formData,
  handleCancel,
  handleChange,
  handleItemChange,
  handleSubmit,
  submitError,
}) {
  const { batchOptions, warehouseOptions } = useInventoryOptions();

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      {submitError && (
        <div className="rounded-sm border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">
          {submitError}
        </div>
      )}

      <SelectField
        error={errors.warehouseId}
        label="Warehouse"
        name="warehouseId"
        value={formData.warehouseId}
        onChange={handleChange}
        options={warehouseOptions}
        placeholder="Select warehouse"
      />

      <div className="space-y-3 rounded-sm border border-gray-200 p-4">
        <div className="text-sm font-medium text-gray-700">Receive Items</div>
        <ErrorText message={errors.items} />

        {formData.items.map((item, index) => {
          const remaining =
            Number(item.quantityOrdered) - Number(item.quantityReceived);

          return (
            <div
              className="grid gap-3 border-t border-gray-100 pt-3 sm:grid-cols-[minmax(0,1fr)_120px_180px]"
              key={item.itemId}
            >
              <div>
                <div className="mb-1 block text-sm font-medium text-gray-700">
                  Product
                </div>
                <div className="rounded-sm border border-gray-200 bg-gray-50 px-3 py-2 text-sm text-gray-700">
                  {item.label}
                  <span className="ml-2 text-xs text-gray-500">
                    Remaining: {remaining}
                  </span>
                </div>
              </div>

              <NumberField
                error={errors[`items.${index}.quantity`]}
                label="Qty"
                min="1"
                name="quantity"
                value={item.quantity}
                onChange={(event) =>
                  handleItemChange(index, event.target.name, event.target.value)
                }
                placeholder="1"
              />

              <SelectField
                error={errors[`items.${index}.batchId`]}
                label="Batch"
                name="batchId"
                value={item.batchId}
                onChange={(event) =>
                  handleItemChange(index, event.target.name, event.target.value)
                }
                options={batchOptions}
                placeholder="No batch"
              />
            </div>
          );
        })}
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
          Receive
        </button>
      </div>
    </form>
  );
}
