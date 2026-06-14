import { ArrowLeft } from "lucide-react";
import { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useInvoiceStore } from "@/store/useInvoiceStore";
import Form from "./Form";

export default function CreateInvoicePage() {
  const navigate = useNavigate();
  const store = useInvoiceStore();
  const { error, errors, formData } = store;

  useEffect(() => {
    store.resetForm();
  }, [store.resetForm]);

  const handleFieldChange = async (event) => {
    const { name, value } = event.target;
    store.setField(name, value);

    if (name === "salesOrderId" && value) {
      await store.loadSalesOrderItems(value);
    }
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (!store.validate()) return;

    const result = await store.createInvoice();
    if (result) {
      navigate("/sales/invoices", { replace: true });
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-3 rounded-sm border border-gray-200 bg-white p-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-lg font-semibold text-gray-900">New Invoice</h2>
          <p className="mt-1 text-sm text-gray-500">
            Create an invoice and add the items to bill.
          </p>
        </div>
        <button
          type="button"
          onClick={() => navigate("/sales/invoices")}
          className="inline-flex items-center justify-center gap-2 rounded-sm border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50"
        >
          <ArrowLeft size={16} />
          Back to invoices
        </button>
      </div>

      <div className="rounded-sm border border-gray-200 bg-white p-4">
        <Form
          addFormItem={store.addFormItem}
          errors={errors}
          formData={formData}
          handleCancel={() => navigate("/sales/invoices")}
          handleChange={handleFieldChange}
          handleItemChange={store.setItemField}
          handleSubmit={handleSubmit}
          isEditing={false}
          removeFormItem={store.removeFormItem}
          submitError={error}
        />
      </div>
    </div>
  );
}
