import { Plus, Trash } from "lucide-react";
import {
  ErrorText,
  NumberField,
  SelectField,
  TextField,
  useInventoryOptions,
} from "@/pages/inventory/sharedFields";
import {
  useCustomerOptions,
  useSalesOrderOptions,
} from "@/pages/sales/sharedOptions";

const PAYMENT_STATUS_OPTIONS = [
  { value: "UNPAID", label: "Unpaid" },
  { value: "PARTIAL", label: "Partial" },
  { value: "PAID", label: "Paid" },
  { value: "HELD", label: "Held" },
  { value: "CANCELLED", label: "Cancelled" },
];

export default function Form({
  addFormItem,
  errors,
  formData,
  handleCancel,
  handleChange,
  handleItemChange,
  handleSubmit,
  isEditing,
  removeFormItem,
  submitError,
}) {
  const customerOptions = useCustomerOptions();
  const salesOrderOptions = useSalesOrderOptions();
  const { batchOptions, productOptions, productsById, warehouseOptions } =
    useInventoryOptions();

  const handleProductChange = (index, event) => {
    const { value } = event.target;
    const product = productsById[value];

    handleItemChange(index, "productId", value);
    if (product) {
      handleItemChange(index, "unitPrice", product.sellingPrice || "");
    }
  };

  const productOptionsFor = (index) => {
    const selectedProductIds = new Set(
      formData.items
        .map((entry, entryIndex) =>
          entryIndex === index ? null : String(entry.productId),
        )
        .filter(Boolean),
    );

    return productOptions.filter(
      (option) => !selectedProductIds.has(String(option.value)),
    );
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
          error={errors.customerId}
          label="Customer"
          name="customerId"
          value={formData.customerId}
          onChange={handleChange}
          options={customerOptions}
          placeholder="Select customer"
        />
        <SelectField
          error={errors.salesOrderId}
          label="Sales Order"
          name="salesOrderId"
          value={formData.salesOrderId}
          onChange={handleChange}
          options={salesOrderOptions}
          placeholder="No sales order"
        />
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <TextField
          error={errors.invoiceNumber}
          label="Invoice Number"
          name="invoiceNumber"
          value={formData.invoiceNumber}
          maxLength={50}
          onChange={handleChange}
          placeholder="Auto generated if blank"
        />
        <TextField
          error={errors.invoiceDate}
          label="Invoice Date"
          name="invoiceDate"
          type="date"
          value={formData.invoiceDate}
          onChange={handleChange}
        />
        <SelectField
          error={errors.paymentStatus}
          label="Payment Status"
          name="paymentStatus"
          value={formData.paymentStatus}
          onChange={handleChange}
          options={PAYMENT_STATUS_OPTIONS}
        />
      </div>

      {!isEditing && (
        <div className="space-y-3 rounded-sm border border-gray-200 p-4">
          <div className="flex items-center justify-between gap-3">
            <div className="text-sm font-medium text-gray-700">Items</div>
            <button
              type="button"
              onClick={addFormItem}
              className="inline-flex items-center gap-1 rounded-sm border border-gray-300 px-2 py-1 text-xs font-medium text-gray-700 hover:bg-gray-50"
            >
              <Plus size={14} />
              Add
            </button>
          </div>
          <ErrorText message={errors.items} />

          {formData.items.map((item, index) => (
            <div
              className="grid gap-3 border-t border-gray-100 pt-3 sm:grid-cols-[minmax(0,1fr)_minmax(0,1fr)_100px_120px_150px_40px]"
              key={index}
            >
              <SelectField
                error={errors[`items.${index}.productId`]}
                label="Product"
                name="productId"
                value={item.productId}
                onChange={(event) => handleProductChange(index, event)}
                options={productOptionsFor(index)}
                placeholder="Select product"
              />
              <SelectField
                error={errors[`items.${index}.warehouseId`]}
                label="Warehouse"
                name="warehouseId"
                value={item.warehouseId}
                onChange={(event) =>
                  handleItemChange(index, event.target.name, event.target.value)
                }
                options={warehouseOptions}
                placeholder="Select warehouse"
              />
              <NumberField
                error={errors[`items.${index}.quantity`]}
                label="Qty"
                name="quantity"
                min="1"
                value={item.quantity}
                onChange={(event) =>
                  handleItemChange(index, event.target.name, event.target.value)
                }
                placeholder="1"
              />
              <NumberField
                error={errors[`items.${index}.unitPrice`]}
                label="Unit Price"
                name="unitPrice"
                value={item.unitPrice}
                onChange={(event) =>
                  handleItemChange(index, event.target.name, event.target.value)
                }
                placeholder="Auto"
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
              <div className="flex items-end">
                <button
                  type="button"
                  onClick={() => removeFormItem(index)}
                  className="mb-[1px] rounded-sm border border-red-200 p-2 text-red-600 hover:bg-red-50"
                  aria-label="Remove item"
                >
                  <Trash size={16} />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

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
