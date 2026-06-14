import { useEffect, useRef, useState } from "react";
import {
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Eye,
  FilePenLine,
  IndianRupee,
  Lock,
  Plus,
  Search,
  Trash,
  Unlock,
} from "lucide-react";
import Modal from "@/components/Modal";
import { cn } from "@/lib/utils";
import { useAuthStore } from "@/store/useAuthStore";
import { useSalesOrderStore } from "@/store/useSalesOrderStore";
import AddItemForm from "./AddItemForm";
import Form from "./Form";
import ReserveForm from "./ReserveForm";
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
  if (["SHIPPED", "DELIVERED"].includes(status)) return "bg-green-100 text-green-700";
  if (status === "PARTIALLY_SHIPPED") return "bg-blue-100 text-blue-700";
  if (status === "CONFIRMED") return "bg-amber-100 text-amber-700";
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

function canModify(order) {
  return order.status === "DRAFT";
}

function canReserve(order) {
  return ["DRAFT", "CONFIRMED"].includes(order.status);
}

function canRelease(order) {
  return order.status === "CONFIRMED";
}

function DetailView({ order }) {
  if (!order) return <p className="text-sm text-gray-500">No order selected.</p>;

  return (
    <div className="space-y-5">
      <div className="grid gap-3 text-sm sm:grid-cols-3">
        <div>
          <div className="text-xs uppercase text-gray-500">Customer</div>
          <div className="font-medium text-gray-900">
            {order.customer
              ? `${order.customer.firstName} ${order.customer.lastName}`
              : `Customer #${order.customerId}`}
          </div>
        </div>
        <div>
          <div className="text-xs uppercase text-gray-500">Order Date</div>
          <div className="font-medium text-gray-900">{formatDate(order.orderDate)}</div>
        </div>
        <div>
          <div className="text-xs uppercase text-gray-500">Total</div>
          <div className="font-medium text-gray-900"><Money value={order.grandTotal} /></div>
        </div>
      </div>

      <div className="overflow-x-auto rounded-sm border border-gray-200">
        <table className="w-full text-left text-sm">
          <thead className="bg-gray-50 text-xs uppercase text-gray-500">
            <tr>
              <th className="px-3 py-2 font-medium">Product</th>
              <th className="px-3 py-2 font-medium">Ordered</th>
              <th className="px-3 py-2 font-medium">Shipped</th>
              <th className="px-3 py-2 font-medium">Unit Price</th>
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
                  <div className="text-xs text-gray-500">{item.product?.sku}</div>
                </td>
                <td className="px-3 py-2 text-gray-600">{item.quantityOrdered}</td>
                <td className="px-3 py-2 text-gray-600">{item.quantityShipped}</td>
                <td className="px-3 py-2 text-gray-600"><Money value={item.unitPrice} /></td>
                <td className="px-3 py-2 font-medium text-gray-900"><Money value={item.lineTotal} /></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export default function SalesOrdersPage() {
  const confirmAction = useConfirm();
  const formModal = useRef(null);
  const detailModal = useRef(null);
  const addItemModal = useRef(null);
  const reserveModal = useRef(null);
  const [editingId, setEditingId] = useState(null);
  const [selectedOrderId, setSelectedOrderId] = useState(null);

  const store = useSalesOrderStore();
  const can = useAuthStore((state) => state.hasPermission);
  const canCreate = can("sales-orders.create");
  const canUpdate = can("sales-orders.update");
  const canDelete = can("sales-orders.delete");
  const canConfirm = can("sales-orders.confirm");
  const canReserveStock = can("sales-orders.reserve-stock");
  const canReleaseStock = can("sales-orders.release-stock");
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
    reserveData,
    reserveErrors,
  } = store;

  useEffect(() => {
    store.fetchSalesOrders();
  }, [store.fetchSalesOrders]);

  const handleCreateClick = () => {
    store.resetForm();
    setEditingId(null);
    formModal.current.open();
  };

  const handleEditClick = (order) => {
    store.setFormData(order);
    setEditingId(order.id);
    formModal.current.open();
  };

  const handleViewClick = async (order) => {
    setSelectedOrderId(order.id);
    await store.fetchSalesOrder(order.id);
    detailModal.current.open();
  };

  const handleAddItemClick = async (order) => {
    setSelectedOrderId(order.id);
    store.resetAddItemForm();
    await store.fetchSalesOrder(order.id);
    addItemModal.current.open();
  };

  const handleReserveClick = async (order) => {
    setSelectedOrderId(order.id);
    const fullOrder = await store.fetchSalesOrder(order.id);
    if (!fullOrder) return;
    store.setReserveFormData(fullOrder);
    reserveModal.current.open();
  };

  const handleDelete = async (id) => {
    if (!(await confirmAction("Are you sure you want to delete this sales order?"))) return;
    await store.deleteSalesOrder(id);
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (!store.validate({ includeItems: !editingId })) return;
    const result = editingId ? await store.editSalesOrder(editingId) : await store.createSalesOrder();
    if (result) {
      setEditingId(null);
      formModal.current.close();
    }
  };

  const handleAddItemSubmit = async (event) => {
    event.preventDefault();
    if (!store.validateAddItem()) return;
    const result = await store.addSalesOrderItem(selectedOrderId);
    if (result) addItemModal.current.close();
  };

  const handleReserveSubmit = async (event) => {
    event.preventDefault();
    if (!store.validateReserve()) return;
    const result = await store.reserveSalesOrder(selectedOrderId);
    if (result) reserveModal.current.close();
  };

  const showingStart = total === 0 ? 0 : (page - 1) * limit + 1;
  const showingEnd = Math.min(page * limit, total);

  return (
    <>
      <div className="rounded-sm border border-gray-200 bg-white">
        <div className="flex flex-col gap-3 rounded-sm border-b border-gray-200 p-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="relative w-full sm:w-64">
            <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"><Search size={20} /></span>
            <input
              value={search}
              onChange={(event) => store.setSearch(event.target.value)}
              placeholder="Search..."
              className="w-full rounded-sm border border-gray-300 py-2 pl-10 pr-3 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20"
            />
          </div>
          {canCreate && <button type="button" onClick={handleCreateClick} className="rounded-sm bg-gray-600 px-4 py-2 text-sm text-white">
            Create
          </button>}
        </div>

        {error && <div className="border-b border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">{error}</div>}

        <div className="overflow-x-auto">
          {data.length === 0 ? (
            <div className="flex min-h-40 items-center justify-center">
              <p className="text-sm text-gray-500">No sales orders yet.</p>
            </div>
          ) : (
            <table className="w-full text-left text-sm">
              <thead className="bg-gray-50 text-xs uppercase text-gray-500">
                <tr>
                  <th className="px-4 py-3 font-medium">Order</th>
                  <th className="px-4 py-3 font-medium">Customer</th>
                  <th className="px-4 py-3 font-medium">Date</th>
                  <th className="px-4 py-3 font-medium">Total</th>
                  <th className="px-4 py-3 font-medium">Status</th>
                  <th className="w-80 px-4 py-3 font-medium">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {data.map((order) => (
                  <tr className="hover:bg-gray-50" key={order.id}>
                    <td className="px-4 py-3 font-medium text-gray-900">{order.orderNumber}</td>
                    <td className="px-4 py-3 text-gray-600">
                      {order.customer ? `${order.customer.firstName} ${order.customer.lastName}` : `Customer #${order.customerId}`}
                    </td>
                    <td className="px-4 py-3 text-gray-600">{formatDate(order.orderDate)}</td>
                    <td className="px-4 py-3 font-medium text-gray-900"><Money value={order.grandTotal} /></td>
                    <td className="px-4 py-3">
                      <span className={cn("rounded-sm px-2 py-1 text-xs font-medium", statusClass(order.status))}>
                        {order.status}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex flex-wrap gap-2">
                        <button type="button" className="inline-flex items-center gap-1 rounded-sm border border-gray-300 px-2 py-1 text-xs font-medium text-gray-700 hover:bg-gray-50" onClick={() => handleViewClick(order)}>
                          <Eye size={14} /> View
                        </button>
                        {canModify(order) && canUpdate && (
                          <button type="button" className="inline-flex items-center gap-1 rounded-sm border border-gray-300 px-2 py-1 text-xs font-medium text-gray-700 hover:bg-gray-50" onClick={() => handleAddItemClick(order)}>
                            <Plus size={14} /> Item
                          </button>
                        )}
                        {order.status === "DRAFT" && canConfirm && (
                          <button type="button" className="inline-flex items-center gap-1 rounded-sm border border-blue-300 px-2 py-1 text-xs font-medium text-blue-700 hover:bg-blue-50" onClick={() => store.confirmSalesOrder(order.id)}>
                            <CheckCircle2 size={14} /> Confirm
                          </button>
                        )}
                        {canReserve(order) && canReserveStock && (
                          <button type="button" className="inline-flex items-center gap-1 rounded-sm border border-green-300 px-2 py-1 text-xs font-medium text-green-700 hover:bg-green-50" onClick={() => handleReserveClick(order)}>
                            <Lock size={14} /> Reserve
                          </button>
                        )}
                        {canRelease(order) && canReleaseStock && (
                          <button type="button" className="inline-flex items-center gap-1 rounded-sm border border-amber-300 px-2 py-1 text-xs font-medium text-amber-700 hover:bg-amber-50" onClick={() => store.releaseSalesOrder(order.id)}>
                            <Unlock size={14} /> Release
                          </button>
                        )}
                        {canModify(order) && canUpdate && (
                          <button type="button" className="inline-flex items-center gap-1 rounded-sm border border-orange-300 px-2 py-1 text-xs font-medium text-orange-700 hover:bg-orange-50" onClick={() => handleEditClick(order)}>
                            <FilePenLine size={14} /> Edit
                          </button>
                        )}
                        {canModify(order) && canDelete && (
                          <button type="button" className="inline-flex items-center gap-1 rounded-sm border border-red-300 px-2 py-1 text-xs font-medium text-red-700 hover:bg-red-50" onClick={() => handleDelete(order.id)}>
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
          <p className="text-sm text-gray-500">Showing {showingStart} to {showingEnd} of {total} results</p>
          <div className="flex items-center justify-end gap-2">
            <button type="button" disabled={page === 1} onClick={() => store.setPage(page - 1)} className="rounded-sm border border-gray-300 px-3 py-2 text-sm font-medium text-gray-700 hover:bg-gray-100 disabled:cursor-not-allowed disabled:opacity-50">
              <ChevronLeft />
            </button>
            {Array.from({ length: totalPages }, (_, index) => {
              const pageNumber = index + 1;
              return (
                <button key={pageNumber} type="button" onClick={() => store.setPage(pageNumber)} className={`rounded-sm px-3 py-2 text-sm font-medium ${page === pageNumber ? "bg-gray-700 text-white" : "border border-gray-300 text-gray-300 hover:bg-gray-100"}`}>
                  {pageNumber}
                </button>
              );
            })}
            <button type="button" disabled={page === totalPages || totalPages === 0} onClick={() => store.setPage(page + 1)} className="rounded-sm border border-gray-300 px-3 py-2 text-sm font-medium text-gray-700 hover:bg-gray-100 disabled:cursor-not-allowed disabled:opacity-50">
              <ChevronRight />
            </button>
          </div>
        </div>
      </div>

      <Modal ref={formModal} title={editingId ? "Edit Sales Order" : "Create Sales Order"} size="max-w-5xl">
        <Form
          addFormItem={store.addFormItem}
          errors={errors}
          formData={formData}
          handleCancel={() => formModal.current.close()}
          handleChange={(event) => store.setField(event.target.name, event.target.value)}
          handleItemChange={store.setItemField}
          handleSubmit={handleSubmit}
          isEditing={Boolean(editingId)}
          removeFormItem={store.removeFormItem}
          submitError={error}
        />
      </Modal>
      <Modal ref={detailModal} title="Sales Order Detail" size="max-w-5xl">
        <DetailView order={detail} />
      </Modal>
      <Modal ref={addItemModal} title="Add Sales Order Item" size="max-w-2xl">
        <AddItemForm
          errors={addItemErrors}
          excludedProductIds={(detail?.items || []).map((item) => item.productId)}
          formData={addItemData}
          handleCancel={() => addItemModal.current.close()}
          handleChange={(event) => store.setAddItemField(event.target.name, event.target.value)}
          handleSubmit={handleAddItemSubmit}
          submitError={error}
        />
      </Modal>
      <Modal ref={reserveModal} title="Reserve Sales Order Stock" size="max-w-5xl">
        <ReserveForm
          errors={reserveErrors}
          formData={reserveData}
          handleCancel={() => reserveModal.current.close()}
          handleChange={(event) => store.setReserveField(event.target.name, event.target.value)}
          handleItemChange={store.setReserveItemField}
          handleSubmit={handleReserveSubmit}
          submitError={error}
        />
      </Modal>
    </>
  );
}
