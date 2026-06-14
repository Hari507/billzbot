import { useEffect, useRef, useState } from "react";
import {
  ChevronLeft,
  ChevronRight,
  Eye,
  FilePenLine,
  IndianRupee,
  PackageCheck,
  Plus,
  Search,
  Trash,
} from "lucide-react";
import Modal from "@/components/Modal";
import { cn } from "@/lib/utils";
import { useAuthStore } from "@/store/useAuthStore";
import { usePurchaseOrderStore } from "@/store/usePurchaseOrderStore";
import AddItemForm from "./AddItemForm";
import Form from "./Form";
import ReceiveForm from "./ReceiveForm";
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
  if (status === "RECEIVED") return "bg-green-100 text-green-700";
  if (status === "PARTIALLY_RECEIVED") return "bg-blue-100 text-blue-700";
  if (status === "CANCELLED") return "bg-red-100 text-red-700";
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

function hasReceivedStock(order) {
  return ["PARTIALLY_RECEIVED", "RECEIVED"].includes(order.status);
}

function canModifyOrder(order) {
  return !hasReceivedStock(order) && order.status !== "CANCELLED";
}

function canReceiveOrder(order) {
  return !["RECEIVED", "CANCELLED"].includes(order.status);
}

function DetailView({ order }) {
  if (!order) {
    return <p className="text-sm text-gray-500">No order selected.</p>;
  }

  return (
    <div className="space-y-5">
      <div className="grid gap-3 text-sm sm:grid-cols-3">
        <div>
          <div className="text-xs uppercase text-gray-500">Supplier</div>
          <div className="font-medium text-gray-900">
            {order.supplier?.companyName || `Supplier #${order.supplierId}`}
          </div>
        </div>
        <div>
          <div className="text-xs uppercase text-gray-500">Order Date</div>
          <div className="font-medium text-gray-900">
            {formatDate(order.orderDate)}
          </div>
        </div>
        <div>
          <div className="text-xs uppercase text-gray-500">Expected</div>
          <div className="font-medium text-gray-900">
            {formatDate(order.expectedDate)}
          </div>
        </div>
      </div>

      <div className="overflow-x-auto rounded-sm border border-gray-200">
        <table className="w-full text-left text-sm">
          <thead className="bg-gray-50 text-xs uppercase text-gray-500">
            <tr>
              <th className="px-3 py-2 font-medium">Product</th>
              <th className="px-3 py-2 font-medium">Ordered</th>
              <th className="px-3 py-2 font-medium">Received</th>
              <th className="px-3 py-2 font-medium">Unit Cost</th>
              <th className="px-3 py-2 font-medium">Line Total</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-200">
            {(order.items || []).map((item) => (
              <tr key={item.id}>
                <td className="px-3 py-2">
                  <div className="font-medium text-gray-900">
                    {item.product?.name || `Product #${item.productId}`}
                  </div>
                  <div className="text-xs text-gray-500">
                    {item.product?.sku}
                  </div>
                </td>
                <td className="px-3 py-2 text-gray-600">
                  {item.quantityOrdered}
                </td>
                <td className="px-3 py-2 text-gray-600">
                  {item.quantityReceived}
                </td>
                <td className="px-3 py-2 text-gray-600">
                  <Money value={item.unitCost} />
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

export default function PurchaseOrdersPage() {
  const confirmAction = useConfirm();
  const formModal = useRef(null);
  const detailModal = useRef(null);
  const addItemModal = useRef(null);
  const receiveModal = useRef(null);
  const [editingId, setEditingId] = useState(null);
  const [selectedOrderId, setSelectedOrderId] = useState(null);

  const data = usePurchaseOrderStore((state) => state.data || []);
  const detail = usePurchaseOrderStore((state) => state.detail);
  const error = usePurchaseOrderStore((state) => state.error);
  const search = usePurchaseOrderStore((state) => state.search);
  const page = usePurchaseOrderStore((state) => state.page);
  const limit = usePurchaseOrderStore((state) => state.limit);
  const total = usePurchaseOrderStore((state) => state.total);
  const totalPages = usePurchaseOrderStore((state) => state.totalPages);
  const setSearch = usePurchaseOrderStore((state) => state.setSearch);
  const setPage = usePurchaseOrderStore((state) => state.setPage);
  const fetchPurchaseOrders = usePurchaseOrderStore(
    (state) => state.fetchPurchaseOrders,
  );
  const fetchPurchaseOrder = usePurchaseOrderStore(
    (state) => state.fetchPurchaseOrder,
  );
  const formData = usePurchaseOrderStore((state) => state.formData);
  const setFormData = usePurchaseOrderStore((state) => state.setFormData);
  const errors = usePurchaseOrderStore((state) => state.errors);
  const setField = usePurchaseOrderStore((state) => state.setField);
  const setItemField = usePurchaseOrderStore((state) => state.setItemField);
  const addFormItem = usePurchaseOrderStore((state) => state.addFormItem);
  const removeFormItem = usePurchaseOrderStore((state) => state.removeFormItem);
  const validate = usePurchaseOrderStore((state) => state.validate);
  const resetForm = usePurchaseOrderStore((state) => state.resetForm);
  const createPurchaseOrder = usePurchaseOrderStore(
    (state) => state.createPurchaseOrder,
  );
  const editPurchaseOrder = usePurchaseOrderStore(
    (state) => state.editPurchaseOrder,
  );
  const deletePurchaseOrder = usePurchaseOrderStore(
    (state) => state.deletePurchaseOrder,
  );
  const addItemData = usePurchaseOrderStore((state) => state.addItemData);
  const addItemErrors = usePurchaseOrderStore((state) => state.addItemErrors);
  const setAddItemField = usePurchaseOrderStore(
    (state) => state.setAddItemField,
  );
  const validateAddItem = usePurchaseOrderStore(
    (state) => state.validateAddItem,
  );
  const resetAddItemForm = usePurchaseOrderStore(
    (state) => state.resetAddItemForm,
  );
  const addPurchaseOrderItem = usePurchaseOrderStore(
    (state) => state.addPurchaseOrderItem,
  );
  const receiveData = usePurchaseOrderStore((state) => state.receiveData);
  const receiveErrors = usePurchaseOrderStore((state) => state.receiveErrors);
  const setReceiveFormData = usePurchaseOrderStore(
    (state) => state.setReceiveFormData,
  );
  const setReceiveField = usePurchaseOrderStore(
    (state) => state.setReceiveField,
  );
  const setReceiveItemField = usePurchaseOrderStore(
    (state) => state.setReceiveItemField,
  );
  const validateReceive = usePurchaseOrderStore(
    (state) => state.validateReceive,
  );
  const receivePurchaseOrder = usePurchaseOrderStore(
    (state) => state.receivePurchaseOrder,
  );
  const can = useAuthStore((state) => state.hasPermission);
  const canCreate = can("purchase-orders.create");
  const canUpdate = can("purchase-orders.update");
  const canDelete = can("purchase-orders.delete");
  const canReceive = can("purchase-orders.receive");

  const handleCreateClick = () => {
    resetForm();
    setEditingId(null);
    formModal.current.open();
  };

  const handleEditClick = (order) => {
    setFormData(order);
    setEditingId(order.id);
    formModal.current.open();
  };

  const handleViewClick = async (order) => {
    setSelectedOrderId(order.id);
    await fetchPurchaseOrder(order.id);
    detailModal.current.open();
  };

  const handleAddItemClick = async (order) => {
    setSelectedOrderId(order.id);
    resetAddItemForm();
    await fetchPurchaseOrder(order.id);
    addItemModal.current.open();
  };

  const handleReceiveClick = async (order) => {
    setSelectedOrderId(order.id);
    const fullOrder = await fetchPurchaseOrder(order.id);
    if (!fullOrder) return;
    setReceiveFormData(fullOrder);
    receiveModal.current.open();
  };

  const handleDelete = async (id) => {
    if (!(await confirmAction("Are you sure you want to delete this purchase order?"))) {
      return;
    }

    await deletePurchaseOrder(id);
  };

  const handleChange = (event) => {
    const { name, value } = event.target;
    setField(name, value);
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (!validate({ includeItems: !editingId })) return;

    const result = editingId
      ? await editPurchaseOrder(editingId)
      : await createPurchaseOrder();

    if (result) {
      setEditingId(null);
      formModal.current.close();
    }
  };

  const handleCancel = () => {
    resetForm();
    formModal.current.close();
  };

  const handleAddItemSubmit = async (event) => {
    event.preventDefault();
    if (!validateAddItem()) return;

    const result = await addPurchaseOrderItem(selectedOrderId);
    if (result) {
      addItemModal.current.close();
    }
  };

  const handleReceiveSubmit = async (event) => {
    event.preventDefault();
    if (!validateReceive()) return;

    const result = await receivePurchaseOrder(selectedOrderId);
    if (result) {
      receiveModal.current.close();
    }
  };

  useEffect(() => {
    fetchPurchaseOrders();
  }, [fetchPurchaseOrders]);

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
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search..."
              className="w-full rounded-sm border border-gray-300 py-2 pl-10 pr-3 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20"
            />
          </div>

          {canCreate && <button
            type="button"
            onClick={handleCreateClick}
            className="rounded-sm bg-gray-600 px-4 py-2 text-sm text-white"
          >
            Create
          </button>}
        </div>

        {error && (
          <div className="border-b border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
            {error}
          </div>
        )}

        <div className="overflow-x-auto">
          {data.length === 0 ? (
            <div className="flex min-h-40 items-center justify-center">
              <p className="text-sm text-gray-500">No purchase orders yet.</p>
            </div>
          ) : (
            <table className="w-full text-left text-sm">
              <thead className="bg-gray-50 text-xs uppercase text-gray-500">
                <tr>
                  <th className="px-4 py-3 font-medium">Order</th>
                  <th className="px-4 py-3 font-medium">Supplier</th>
                  <th className="px-4 py-3 font-medium">Dates</th>
                  <th className="px-4 py-3 font-medium">Total</th>
                  <th className="px-4 py-3 font-medium">Status</th>
                  <th className="w-72 px-4 py-3 font-medium">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {data.map((order) => {
                  const canModify = canModifyOrder(order);
                  return (
                    <tr className="hover:bg-gray-50" key={order.id}>
                      <td className="px-4 py-3 font-medium text-gray-900">
                        {order.orderNumber}
                      </td>
                      <td className="px-4 py-3 text-gray-600">
                        {order.supplier?.companyName ||
                          `Supplier #${order.supplierId}`}
                      </td>
                      <td className="px-4 py-3 text-gray-600">
                        <div>{formatDate(order.orderDate)}</div>
                        <div className="mt-1 text-xs text-gray-500">
                          Expected: {formatDate(order.expectedDate)}
                        </div>
                      </td>
                      <td className="px-4 py-3 font-medium text-gray-900">
                        <Money value={order.totalAmount} />
                      </td>
                      <td className="px-4 py-3">
                        <span
                          className={cn(
                            "rounded-sm px-2 py-1 text-xs font-medium",
                            statusClass(order.status),
                          )}
                        >
                          {order.status}
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex flex-wrap gap-2">
                          <button
                            type="button"
                            className="inline-flex items-center gap-1 rounded-sm border border-gray-300 px-2 py-1 text-xs font-medium text-gray-700 hover:bg-gray-50"
                            onClick={() => handleViewClick(order)}
                          >
                            <Eye size={14} />
                            View
                          </button>
                          {canModify && canUpdate && (
                            <button
                              type="button"
                              className="inline-flex items-center gap-1 rounded-sm border border-gray-300 px-2 py-1 text-xs font-medium text-gray-700 hover:bg-gray-50"
                              onClick={() => handleAddItemClick(order)}
                            >
                              <Plus size={14} />
                              Item
                            </button>
                          )}
                          {canReceiveOrder(order) && canReceive && (
                            <button
                              type="button"
                              className="inline-flex items-center gap-1 rounded-sm border border-green-300 px-2 py-1 text-xs font-medium text-green-700 hover:bg-green-50"
                              onClick={() => handleReceiveClick(order)}
                            >
                              <PackageCheck size={14} />
                              Receive
                            </button>
                          )}
                          {canModify && canUpdate && (
                            <button
                              type="button"
                              className="inline-flex items-center gap-1 rounded-sm border border-orange-300 px-2 py-1 text-xs font-medium text-orange-700 hover:bg-orange-50"
                              onClick={() => handleEditClick(order)}
                            >
                              <FilePenLine size={14} />
                              Edit
                            </button>
                          )}
                          {!hasReceivedStock(order) && canDelete && (
                            <button
                              type="button"
                              className="inline-flex items-center gap-1 rounded-sm border border-red-300 px-2 py-1 text-xs font-medium text-red-700 hover:bg-red-50"
                              onClick={() => handleDelete(order.id)}
                            >
                              <Trash size={14} />
                              Delete
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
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
              onClick={() => setPage(page - 1)}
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
                  onClick={() => setPage(pageNumber)}
                  className={`rounded-sm px-3 py-2 text-sm font-medium ${
                    page === pageNumber
                      ? "bg-gray-700 text-white"
                      : "border border-gray-300 text-gray-300 hover:bg-gray-100"
                  }`}
                >
                  {pageNumber}
                </button>
              );
            })}
            <button
              type="button"
              disabled={page === totalPages || totalPages === 0}
              onClick={() => setPage(page + 1)}
              className="rounded-sm border border-gray-300 px-3 py-2 text-sm font-medium text-gray-700 hover:bg-gray-100 disabled:cursor-not-allowed disabled:opacity-50"
            >
              <ChevronRight />
            </button>
          </div>
        </div>
      </div>

      <Modal
        ref={formModal}
        title={editingId ? "Edit Purchase Order" : "Create Purchase Order"}
        size="max-w-5xl"
      >
        <Form
          addFormItem={addFormItem}
          errors={errors}
          formData={formData}
          handleCancel={handleCancel}
          handleChange={handleChange}
          handleItemChange={setItemField}
          handleSubmit={handleSubmit}
          isEditing={Boolean(editingId)}
          removeFormItem={removeFormItem}
          submitError={error}
        />
      </Modal>

      <Modal ref={detailModal} title="Purchase Order Detail" size="max-w-5xl">
        <DetailView order={detail} />
      </Modal>

      <Modal ref={addItemModal} title="Add Purchase Order Item" size="max-w-2xl">
        <AddItemForm
          errors={addItemErrors}
          excludedProductIds={(detail?.items || []).map((item) => item.productId)}
          formData={addItemData}
          handleCancel={() => addItemModal.current.close()}
          handleChange={(event) =>
            setAddItemField(event.target.name, event.target.value)
          }
          handleSubmit={handleAddItemSubmit}
          submitError={error}
        />
      </Modal>

      <Modal ref={receiveModal} title="Receive Purchase Order" size="max-w-5xl">
        <ReceiveForm
          errors={receiveErrors}
          formData={receiveData}
          handleCancel={() => receiveModal.current.close()}
          handleChange={(event) =>
            setReceiveField(event.target.name, event.target.value)
          }
          handleItemChange={setReceiveItemField}
          handleSubmit={handleReceiveSubmit}
          submitError={error}
        />
      </Modal>
    </>
  );
}
