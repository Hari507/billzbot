import {
  ErrorText,
  NumberField,
  SelectField,
  TextAreaField,
  fieldClass,
  useInventoryOptions,
} from "./sharedFields";

const ACTION_OPTIONS = [
  { value: "ADJUST", label: "Adjust" },
  { value: "RECEIVE", label: "Receive" },
  { value: "RESERVE", label: "Reserve" },
  { value: "RELEASE", label: "Release Reserved" },
  { value: "CONSUME", label: "Consume Reserved" },
  { value: "TRANSFER", label: "Transfer" },
];

const TRANSACTION_OPTIONS = [
  { value: "ADJUSTMENT", label: "Adjustment" },
  { value: "RETURN", label: "Return" },
  { value: "PO_RECEIPT", label: "PO Receipt" },
  { value: "SO_SHIPMENT", label: "SO Shipment" },
  { value: "TRANSFER_IN", label: "Transfer In" },
  { value: "TRANSFER_OUT", label: "Transfer Out" },
];

const SOURCE_OPTIONS = [
  { value: "MANUAL", label: "Manual" },
  { value: "PURCHASE_ORDER", label: "Purchase Order" },
  { value: "SALES_ORDER", label: "Sales Order" },
  { value: "INVOICE", label: "Invoice" },
  { value: "TRANSFER", label: "Transfer" },
];

export default function ActionForm({
  actionOptions = ACTION_OPTIONS,
  errors,
  formData,
  handleCancel,
  handleChange,
  handleSubmit,
}) {
  const { batchOptions, productOptions, warehouseOptions } =
    useInventoryOptions();
  const isTransfer = formData.actionType === "TRANSFER";
  const isAdjust = formData.actionType === "ADJUST";

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      <div className="grid gap-4 sm:grid-cols-2">
        <SelectField
          error={errors.actionType}
          label="Action"
          name="actionType"
          value={formData.actionType}
          onChange={handleChange}
          options={actionOptions}
        />

        <SelectField
          error={errors.productId}
          label="Product"
          name="productId"
          value={formData.productId}
          onChange={handleChange}
          options={productOptions}
          placeholder="Select product"
        />
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        {isTransfer ? (
          <>
            <SelectField
              error={errors.fromWarehouseId}
              label="From Warehouse"
              name="fromWarehouseId"
              value={formData.fromWarehouseId}
              onChange={handleChange}
              options={warehouseOptions}
              placeholder="Select warehouse"
            />
            <SelectField
              error={errors.toWarehouseId}
              label="To Warehouse"
              name="toWarehouseId"
              value={formData.toWarehouseId}
              onChange={handleChange}
              options={warehouseOptions}
              placeholder="Select warehouse"
            />
          </>
        ) : (
          <SelectField
            error={errors.warehouseId}
            label="Warehouse"
            name="warehouseId"
            value={formData.warehouseId}
            onChange={handleChange}
            options={warehouseOptions}
            placeholder="Select warehouse"
          />
        )}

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

      <div className="grid gap-4 sm:grid-cols-3">
        {isAdjust ? (
          <>
            <NumberField
              error={errors.quantityDelta}
              label="Quantity Delta"
              min="-999999"
              name="quantityDelta"
              value={formData.quantityDelta}
              onChange={handleChange}
              placeholder="-5 or 10"
            />
            <SelectField
              error={errors.transactionType}
              label="Transaction Type"
              name="transactionType"
              value={formData.transactionType}
              onChange={handleChange}
              options={TRANSACTION_OPTIONS}
            />
            <SelectField
              error={errors.sourceType}
              label="Source Type"
              name="sourceType"
              value={formData.sourceType}
              onChange={handleChange}
              options={SOURCE_OPTIONS}
            />
          </>
        ) : (
          <NumberField
            error={errors.quantity}
            label="Quantity"
            min="1"
            name="quantity"
            value={formData.quantity}
            onChange={handleChange}
            placeholder="10"
          />
        )}

        {!isTransfer && (
          <div>
            <label
              htmlFor="sourceId"
              className="mb-1 block text-sm font-medium text-gray-700"
            >
              Source ID
            </label>
            <input
              id="sourceId"
              name="sourceId"
              type="number"
              min="1"
              value={formData.sourceId}
              onChange={handleChange}
              placeholder="Optional"
              className={fieldClass(errors.sourceId)}
            />
            <ErrorText message={errors.sourceId} />
          </div>
        )}
      </div>

      <TextAreaField
        error={errors.notes}
        label="Notes"
        name="notes"
        value={formData.notes}
        onChange={handleChange}
        placeholder="Optional stock note"
      />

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
