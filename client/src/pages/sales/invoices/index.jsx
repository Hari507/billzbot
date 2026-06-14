import { useEffect, useRef, useState } from "react";
import {
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Eye,
  FilePenLine,
  IndianRupee,
  PackageCheck,
  Plus,
  Printer,
  Search,
  Trash,
} from "lucide-react";
import { useNavigate } from "react-router-dom";
import Modal from "@/components/Modal";
import { printInvoice } from "@/pages/pos/receipt";
import { cn } from "@/lib/utils";
import { useAuthStore } from "@/store/useAuthStore";
import { useInvoiceStore } from "@/store/useInvoiceStore";
import { useSettingsStore } from "@/store/useSettingsStore";
import AddItemForm from "./AddItemForm";
import Form from "./Form";
import { useConfirm } from "@/components/AlertProvider";

function formatDate(value) {
  if (!value) return "-";
  return new Intl.DateTimeFormat("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  }).format(new Date(value));
}

function statusClass(status) {
  if (["PAID", "CONFIRMED"].includes(status))
    return "bg-green-100 text-green-700";
  if (status === "PARTIAL") return "bg-blue-100 text-blue-700";
  if (status === "HELD") return "bg-amber-100 text-amber-700";
  if (["CANCELLED", "REFUNDED"].includes(status))
    return "bg-red-100 text-red-700";
  return "bg-gray-100 text-gray-700";
}

function Money({ value }) {
  return (
    <span className="relative inline-flex items-center">
      <IndianRupee aria-hidden="true" className="mr-1 size-4 text-gray-400" />
      {Number(value || 0).toFixed(2)}
    </span>
  );
}

function canModify(invoice) {
  return (
    invoice.stockStatus !== "CONFIRMED" &&
    !["PAID", "REFUNDED", "CANCELLED"].includes(invoice.paymentStatus)
  );
}

function canConfirmStock(invoice) {
  return (
    invoice.stockStatus !== "CONFIRMED" &&
    !["HELD", "CANCELLED", "REFUNDED"].includes(invoice.paymentStatus)
  );
}

function DetailView({ invoice }) {
  if (!invoice)
    return <p className="text-sm text-gray-500">No invoice selected.</p>;

  return (
    <div className="space-y-5">
      <div className="grid gap-3 text-sm sm:grid-cols-4">
        <div>
          <div className="text-xs uppercase text-gray-500">Customer</div>
          <div className="font-medium text-gray-900">
            {invoice.customer
              ? `${invoice.customer.firstName} ${invoice.customer.lastName}`
              : `Customer #${invoice.customerId}`}
          </div>
        </div>
        <div>
          <div className="text-xs uppercase text-gray-500">Sales Order</div>
          <div className="font-medium text-gray-900">
            {invoice.salesOrder?.orderNumber || "-"}
          </div>
        </div>
        <div>
          <div className="text-xs uppercase text-gray-500">Invoice Date</div>
          <div className="font-medium text-gray-900">
            {formatDate(invoice.invoiceDate)}
          </div>
        </div>
        <div>
          <div className="text-xs uppercase text-gray-500">Total</div>
          <div className="font-medium text-gray-900">
            <Money value={invoice.grandTotal} />
          </div>
        </div>
      </div>

      <div className="overflow-x-auto rounded-sm border border-gray-200">
        <table className="w-full text-left text-sm">
          <thead className="bg-gray-50 text-xs uppercase text-gray-500">
            <tr>
              <th className="px-3 py-2 font-medium">Product</th>
              <th className="px-3 py-2 font-medium">Warehouse</th>
              <th className="px-3 py-2 font-medium">Qty</th>
              <th className="px-3 py-2 font-medium">Unit Price</th>
              <th className="px-3 py-2 font-medium">Line Total</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-200">
            {(invoice.items || []).map((item) => (
              <tr key={item.id}>
                <td className="px-3 py-2">
                  <div className="font-medium text-gray-900">
                    {item.product?.name || `Product #${item.productId}`}
                  </div>
                  <div className="text-xs text-gray-500">
                    {item.product?.sku}
                  </div>
                </td>
                <td className="px-3 py-2 text-gray-600">#{item.warehouseId}</td>
                <td className="px-3 py-2 text-gray-600">{item.quantity}</td>
                <td className="px-3 py-2 text-gray-600">
                  <Money value={item.unitPrice} />
                </td>
                <td className="px-3 py-2 font-medium text-gray-900">
                  <Money value={item.lineTotal} />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export default function InvoicesPage() {
  const confirmAction = useConfirm();
  const formModal = useRef(null);
  const detailModal = useRef(null);
  const addItemModal = useRef(null);
  const navigate = useNavigate();
  const [editingId, setEditingId] = useState(null);
  const [selectedInvoiceId, setSelectedInvoiceId] = useState(null);
  const store = useInvoiceStore();
  const settings = useSettingsStore((state) => state.data);
  const fetchSettings = useSettingsStore((state) => state.fetchSettings);
  const can = useAuthStore((state) => state.hasPermission);
  const canCreate = can("invoices.create");
  const canUpdate = can("invoices.update");
  const canDelete = can("invoices.delete");
  const canConfirm = can("invoices.confirm");
  const {
    data,
    detail,
    error,
    search,
    page,
    limit,
    total,
    totalPages,
    formData,
    errors,
    addItemData,
    addItemErrors,
  } = store;

  useEffect(() => {
    store.fetchInvoices();
  }, [store.fetchInvoices]);

  useEffect(() => {
    fetchSettings();
  }, [fetchSettings]);

  const handleCreateClick = () => {
    navigate("/sales/invoices/new");
  };

  const handleEditClick = (invoice) => {
    store.setFormData(invoice);
    setEditingId(invoice.id);
    formModal.current.open();
  };

  const handleViewClick = async (invoice) => {
    setSelectedInvoiceId(invoice.id);
    await store.fetchInvoice(invoice.id);
    detailModal.current.open();
  };

  const handlePrintClick = async (invoice) => {
    const fullInvoice = await store.fetchInvoice(invoice.id);
    if (fullInvoice) printInvoice(fullInvoice, settings);
  };

  const handleAddItemClick = async (invoice) => {
    setSelectedInvoiceId(invoice.id);
    store.resetAddItemForm();
    await store.fetchInvoice(invoice.id);
    addItemModal.current.open();
  };

  const handleDelete = async (id) => {
    if (!(await confirmAction("Are you sure you want to delete this invoice?")))
      return;
    await store.deleteInvoice(id);
  };

  const handleFieldChange = async (event) => {
    const { name, value } = event.target;
    store.setField(name, value);

    if (name === "salesOrderId" && value) {
      await store.loadSalesOrderItems(value);
    }
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (!store.validate({ includeItems: !editingId })) return;
    const result = editingId
      ? await store.editInvoice(editingId)
      : await store.createInvoice();
    if (result) {
      setEditingId(null);
      formModal.current.close();
    }
  };

  const handleAddItemSubmit = async (event) => {
    event.preventDefault();
    if (!store.validateAddItem()) return;
    const result = await store.addInvoiceItem(selectedInvoiceId);
    if (result) addItemModal.current.close();
  };

  const showingStart = total === 0 ? 0 : (page - 1) * limit + 1;
  const showingEnd = Math.min(page * limit, total);

  return (
    <>
      <div className="rounded-sm border border-gray-200 bg-white">
        <div className="flex flex-col gap-3 rounded-sm border-b border-gray-200 p-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="relative w-full sm:w-64">
            <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400">
              <Search size={20} />
            </span>
            <input
              value={search}
              onChange={(event) => store.setSearch(event.target.value)}
              placeholder="Search..."
              className="w-full rounded-sm border border-gray-300 py-2 pl-10 pr-3 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20"
            />
          </div>
          {canCreate && (
            <button
              type="button"
              onClick={handleCreateClick}
              className="inline-flex items-center gap-2 rounded-sm bg-gray-600 px-4 py-2 text-sm font-medium text-white hover:bg-gray-700"
            >
              <Plus size={16} />
              New Invoice
            </button>
          )}
        </div>

        {error && (
          <div className="border-b border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
            {error}
          </div>
        )}

        <div className="overflow-x-auto">
          {data.length === 0 ? (
            <div className="flex min-h-40 items-center justify-center">
              <p className="text-sm text-gray-500">No invoices yet.</p>
            </div>
          ) : (
            <table className="w-full text-left text-sm">
              <thead className="bg-gray-50 text-xs uppercase text-gray-500">
                <tr>
                  <th className="px-4 py-3 font-medium">Invoice</th>
                  <th className="px-4 py-3 font-medium">Customer</th>
                  <th className="px-4 py-3 font-medium">Date</th>
                  <th className="px-4 py-3 font-medium">Total</th>
                  <th className="px-4 py-3 font-medium">Payment</th>
                  <th className="px-4 py-3 font-medium">Stock</th>
                  <th className="w-80 px-4 py-3 font-medium">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {data.map((invoice) => (
                  <tr className="hover:bg-gray-50" key={invoice.id}>
                    <td className="px-4 py-3 font-medium text-gray-900">
                      {invoice.invoiceNumber}
                    </td>
                    <td className="px-4 py-3 text-gray-600">
                      {invoice.customer
                        ? `${invoice.customer.firstName} ${invoice.customer.lastName}`
                        : `Customer #${invoice.customerId}`}
                    </td>
                    <td className="px-4 py-3 text-gray-600">
                      {formatDate(invoice.invoiceDate)}
                    </td>
                    <td className="px-4 py-3 font-medium text-gray-900">
                      <Money value={invoice.grandTotal} />
                    </td>
                    <td className="px-4 py-3">
                      <span
                        className={cn(
                          "rounded-sm px-2 py-1 text-xs font-medium",
                          statusClass(invoice.paymentStatus),
                        )}
                      >
                        {invoice.paymentStatus}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <span
                        className={cn(
                          "rounded-sm px-2 py-1 text-xs font-medium",
                          statusClass(invoice.stockStatus),
                        )}
                      >
                        {invoice.stockStatus}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex flex-wrap gap-2">
                        <button
                          type="button"
                          className="inline-flex items-center gap-1 rounded-sm border border-gray-300 px-2 py-1 text-xs font-medium text-gray-700 hover:bg-gray-50"
                          onClick={() => handleViewClick(invoice)}
                        >
                          <Eye size={14} /> View
                        </button>
                        <button
                          type="button"
                          className="inline-flex items-center gap-1 rounded-sm border border-gray-300 px-2 py-1 text-xs font-medium text-gray-700 hover:bg-gray-50"
                          onClick={() => handlePrintClick(invoice)}
                        >
                          <Printer size={14} /> Print
                        </button>
                        {canModify(invoice) && canUpdate && (
                          <button
                            type="button"
                            className="inline-flex items-center gap-1 rounded-sm border border-gray-300 px-2 py-1 text-xs font-medium text-gray-700 hover:bg-gray-50"
                            onClick={() => handleAddItemClick(invoice)}
                          >
                            <Plus size={14} /> Item
                          </button>
                        )}
                        {canConfirmStock(invoice) && canConfirm && (
                          <button
                            type="button"
                            className="inline-flex items-center gap-1 rounded-sm border border-green-300 px-2 py-1 text-xs font-medium text-green-700 hover:bg-green-50"
                            onClick={() => store.confirmInvoice(invoice.id)}
                          >
                            <PackageCheck size={14} /> Confirm Stock
                          </button>
                        )}
                        {invoice.stockStatus === "CONFIRMED" && (
                          <span className="inline-flex items-center gap-1 rounded-sm border border-green-200 bg-green-50 px-2 py-1 text-xs font-medium text-green-700">
                            <CheckCircle2 size={14} /> Confirmed
                          </span>
                        )}
                        {canModify(invoice) && canUpdate && (
                          <button
                            type="button"
                            className="inline-flex items-center gap-1 rounded-sm border border-orange-300 px-2 py-1 text-xs font-medium text-orange-700 hover:bg-orange-50"
                            onClick={() => handleEditClick(invoice)}
                          >
                            <FilePenLine size={14} /> Edit
                          </button>
                        )}
                        {canModify(invoice) && canDelete && (
                          <button
                            type="button"
                            className="inline-flex items-center gap-1 rounded-sm border border-red-300 px-2 py-1 text-xs font-medium text-red-700 hover:bg-red-50"
                            onClick={() => handleDelete(invoice.id)}
                          >
                            <Trash size={14} /> Delete
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>

        <div className="flex flex-col gap-3 border-t border-gray-200 px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-sm text-gray-500">
            Showing {showingStart} to {showingEnd} of {total} results
          </p>
          <div className="flex items-center justify-end gap-2">
            <button
              type="button"
              disabled={page === 1}
              onClick={() => store.setPage(page - 1)}
              className="rounded-sm border border-gray-300 px-3 py-2 text-sm font-medium text-gray-700 hover:bg-gray-100 disabled:cursor-not-allowed disabled:opacity-50"
            >
              <ChevronLeft />
            </button>
            {Array.from({ length: totalPages }, (_, index) => {
              const pageNumber = index + 1;
              return (
                <button
                  key={pageNumber}
                  type="button"
                  onClick={() => store.setPage(pageNumber)}
                  className={`rounded-sm px-3 py-2 text-sm font-medium ${page === pageNumber ? "bg-gray-700 text-white" : "border border-gray-300 text-gray-300 hover:bg-gray-100"}`}
                >
                  {pageNumber}
                </button>
              );
            })}
            <button
              type="button"
              disabled={page === totalPages || totalPages === 0}
              onClick={() => store.setPage(page + 1)}
              className="rounded-sm border border-gray-300 px-3 py-2 text-sm font-medium text-gray-700 hover:bg-gray-100 disabled:cursor-not-allowed disabled:opacity-50"
            >
              <ChevronRight />
            </button>
          </div>
        </div>
      </div>

      <Modal
        ref={formModal}
        title={editingId ? "Edit Invoice" : "Create Invoice"}
        size="max-w-6xl"
      >
        <Form
          addFormItem={store.addFormItem}
          errors={errors}
          formData={formData}
          handleCancel={() => formModal.current.close()}
          handleChange={handleFieldChange}
          handleItemChange={store.setItemField}
          handleSubmit={handleSubmit}
          isEditing={Boolean(editingId)}
          removeFormItem={store.removeFormItem}
          submitError={error}
        />
      </Modal>
      <Modal ref={detailModal} title="Invoice Detail" size="max-w-5xl">
        <DetailView invoice={detail} />
      </Modal>
      <Modal ref={addItemModal} title="Add Invoice Item" size="max-w-3xl">
        <AddItemForm
          errors={addItemErrors}
          excludedProductIds={(detail?.items || []).map(
            (item) => item.productId,
          )}
          formData={addItemData}
          handleCancel={() => addItemModal.current.close()}
          handleChange={(event) =>
            store.setAddItemField(event.target.name, event.target.value)
          }
          handleSubmit={handleAddItemSubmit}
          submitError={error}
        />
      </Modal>
    </>
  );
}
