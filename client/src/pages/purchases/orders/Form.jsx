import { useEffect, useState } from "react";
import { Plus, Trash } from "lucide-react";
import api from "@/api/axiosInstance";
import {
  ErrorText,
  NumberField,
  SelectField,
  TextField,
  useInventoryOptions,
} from "@/pages/inventory/sharedFields";

const STATUS_OPTIONS = [
  { value: "DRAFT", label: "Draft" },
  { value: "ORDERED", label: "Ordered" },
  { value: "PARTIALLY_RECEIVED", label: "Partially Received" },
  { value: "RECEIVED", label: "Received" },
  { value: "CANCELLED", label: "Cancelled" },
];

function useSupplierOptions() {
  const [suppliers, setSuppliers] = useState([]);

  useEffect(() => {
    let isMounted = true;

    api
      .get("suppliers", { params: { page: 1, limit: 1000, activeOnly: true } })
      .then((response) => {
        if (!isMounted) return;
        setSuppliers(response.data?.data || []);
      })
      .catch(() => {
        if (!isMounted) return;
        setSuppliers([]);
      });

    return () => {
      isMounted = false;
    };
  }, []);

  return suppliers.map((supplier) => ({
    value: supplier.id,
    label: supplier.companyName,
  }));
}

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
  const supplierOptions = useSupplierOptions();
  const { productOptions, productsById } = useInventoryOptions();

  const handleProductChange = (index, event) => {
    const { value } = event.target;
    const product = productsById[value];

    handleItemChange(index, "productId", value);
    if (product) {
      handleItemChange(index, "unitCost", product.costPrice || "");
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
          error={errors.supplierId}
          label="Supplier"
          name="supplierId"
          value={formData.supplierId}
          onChange={handleChange}
          options={supplierOptions}
          placeholder="Select supplier"
        />

        <TextField
          error={errors.orderNumber}
          label="Order Number"
          name="orderNumber"
          value={formData.orderNumber}
          maxLength={50}
          onChange={handleChange}
          placeholder="Auto generated if blank"
        />
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <TextField
          error={errors.orderDate}
          label="Order Date"
          name="orderDate"
          type="date"
          value={formData.orderDate}
          onChange={handleChange}
        />

        <TextField
          error={errors.expectedDate}
          label="Expected Date"
          name="expectedDate"
          type="date"
          value={formData.expectedDate}
          onChange={handleChange}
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
              className="grid gap-3 border-t border-gray-100 pt-3 sm:grid-cols-[minmax(0,1fr)_120px_140px_40px]"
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

              <NumberField
                error={errors[`items.${index}.quantityOrdered`]}
                label="Qty"
                name="quantityOrdered"
                min="1"
                value={item.quantityOrdered}
                onChange={(event) =>
                  handleItemChange(index, event.target.name, event.target.value)
                }
                placeholder="10"
              />

              <NumberField
                error={errors[`items.${index}.unitCost`]}
                label="Unit Cost"
                name="unitCost"
                value={item.unitCost}
                onChange={(event) =>
                  handleItemChange(index, event.target.name, event.target.value)
                }
                placeholder="100"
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
