import { useEffect, useRef } from "react";
import {
  ArrowRightLeft,
  ChevronLeft,
  ChevronRight,
  CircleMinus,
  CirclePlus,
  PackageCheck,
  RotateCcw,
  Search,
} from "lucide-react";
import Modal from "@/components/Modal";
import { useAuthStore } from "@/store/useAuthStore";
import { useInventoryStore } from "@/store/useInventoryStore";
import ActionForm from "./ActionForm";

function EmptyValue() {
  return <span className="text-gray-400">-</span>;
}

export default function InventoryPage() {
  const actionModal = useRef(null);
  const can = useAuthStore((state) => state.hasPermission);
  const canAdjust = can("inventory.adjust");
  const canReceive = can("inventory.receive");
  const canReserve = can("inventory.reserve");
  const canTransfer = can("inventory.transfer");
  const actionOptions = [
    canAdjust && { value: "ADJUST", label: "Adjust" },
    canReceive && { value: "RECEIVE", label: "Receive" },
    canReserve && { value: "RESERVE", label: "Reserve" },
    canReserve && { value: "RELEASE", label: "Release Reserved" },
    canReserve && { value: "CONSUME", label: "Consume Reserved" },
    canTransfer && { value: "TRANSFER", label: "Transfer" },
  ].filter(Boolean);

  const data = useInventoryStore((state) => state.data || []);
  const search = useInventoryStore((state) => state.search);
  const page = useInventoryStore((state) => state.page);
  const limit = useInventoryStore((state) => state.limit);
  const total = useInventoryStore((state) => state.total);
  const totalPages = useInventoryStore((state) => state.totalPages);
  const setSearch = useInventoryStore((state) => state.setSearch);
  const setPage = useInventoryStore((state) => state.setPage);
  const fetchInventory = useInventoryStore((state) => state.fetchInventory);
  const actionFormData = useInventoryStore((state) => state.actionFormData);
  const actionErrors = useInventoryStore((state) => state.actionErrors);
  const setActionField = useInventoryStore((state) => state.setActionField);
  const prepareActionForm = useInventoryStore((state) => state.prepareActionForm);
  const validateAction = useInventoryStore((state) => state.validateAction);
  const resetActionForm = useInventoryStore((state) => state.resetActionForm);
  const submitInventoryAction = useInventoryStore(
    (state) => state.submitInventoryAction,
  );

  const handleActionClick = () => {
    resetActionForm();
    if (actionOptions[0]) setActionField("actionType", actionOptions[0].value);
    actionModal.current.open();
  };

  const handleRowActionClick = (row, actionType) => {
    prepareActionForm(row, actionType);
    actionModal.current.open();
  };

  const handleChange = (event) => {
    const { name, value } = event.target;
    setActionField(name, value);
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (!validateAction()) return;

    const result = await submitInventoryAction();
    if (result) {
      actionModal.current.close();
    }
  };

  const handleCancel = () => {
    resetActionForm();
    actionModal.current.close();
  };

  useEffect(() => {
    fetchInventory();
  }, [fetchInventory]);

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

          {(canAdjust || canReceive || canReserve || canTransfer) && <button
            type="button"
            onClick={handleActionClick}
            className="rounded-sm bg-gray-600 px-4 py-2 text-sm text-white"
          >
            Stock Action
          </button>}
        </div>

        <div className="overflow-x-auto">
          {data.length === 0 ? (
            <div className="flex min-h-40 items-center justify-center">
              <p className="text-sm text-gray-500">No stock yet.</p>
            </div>
          ) : (
            <table className="w-full text-left text-sm">
              <thead className="bg-gray-50 text-xs uppercase text-gray-500">
                <tr>
                  <th className="px-4 py-3 font-medium">Product</th>
                  <th className="px-4 py-3 font-medium">Warehouse</th>
                  <th className="px-4 py-3 font-medium">Batch</th>
                  <th className="px-4 py-3 font-medium">On Hand</th>
                  <th className="px-4 py-3 font-medium">Reserved</th>
                  <th className="px-4 py-3 font-medium">Available</th>
                  <th className="w-72 px-4 py-3 font-medium">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {data.map((row) => (
                  <tr className="hover:bg-gray-50" key={row.id}>
                    <td className="px-4 py-3">
                      <div className="font-medium text-gray-900">
                        {row.product?.name || `Product #${row.productId}`}
                      </div>
                      <div className="mt-1 text-xs text-gray-500">
                        {row.product?.sku || <EmptyValue />}
                      </div>
                    </td>
                    <td className="px-4 py-3 text-gray-600">
                      {row.warehouse?.name || `Warehouse #${row.warehouseId}`}
                    </td>
                    <td className="px-4 py-3 text-gray-600">
                      {row.batch?.batchNumber || <EmptyValue />}
                    </td>
                    <td className="px-4 py-3 font-medium text-gray-900">
                      {row.quantityOnHand}
                    </td>
                    <td className="px-4 py-3 text-gray-600">
                      {row.reservedQuantity}
                    </td>
                    <td className="px-4 py-3 font-medium text-green-700">
                      {row.availableQuantity ??
                        row.quantityOnHand - row.reservedQuantity}
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex flex-wrap gap-2">
                        {canAdjust && <button
                          type="button"
                          className="inline-flex items-center gap-1 rounded-sm border border-gray-300 px-2 py-1 text-xs font-medium text-gray-700 hover:bg-gray-50"
                          onClick={() => handleRowActionClick(row, "ADJUST")}
                        >
                          <CirclePlus size={14} />
                          Adjust
                        </button>}
                        {canReceive && <button
                          type="button"
                          className="inline-flex items-center gap-1 rounded-sm border border-green-300 px-2 py-1 text-xs font-medium text-green-700 hover:bg-green-50"
                          onClick={() => handleRowActionClick(row, "RECEIVE")}
                        >
                          <PackageCheck size={14} />
                          Receive
                        </button>}
                        {canReserve && <button
                          type="button"
                          className="inline-flex items-center gap-1 rounded-sm border border-blue-300 px-2 py-1 text-xs font-medium text-blue-700 hover:bg-blue-50"
                          onClick={() => handleRowActionClick(row, "RESERVE")}
                        >
                          <CircleMinus size={14} />
                          Reserve
                        </button>}
                        {canTransfer && <button
                          type="button"
                          className="inline-flex items-center gap-1 rounded-sm border border-gray-300 px-2 py-1 text-xs font-medium text-gray-700 hover:bg-gray-50"
                          onClick={() => handleRowActionClick(row, "TRANSFER")}
                        >
                          <ArrowRightLeft size={14} />
                          Transfer
                        </button>}
                        {canReserve && Number(row.reservedQuantity) > 0 && (
                          <>
                            <button
                              type="button"
                              className="inline-flex items-center gap-1 rounded-sm border border-amber-300 px-2 py-1 text-xs font-medium text-amber-700 hover:bg-amber-50"
                              onClick={() =>
                                handleRowActionClick(row, "RELEASE")
                              }
                            >
                              <RotateCcw size={14} />
                              Release
                            </button>
                            <button
                              type="button"
                              className="inline-flex items-center gap-1 rounded-sm border border-red-300 px-2 py-1 text-xs font-medium text-red-700 hover:bg-red-50"
                              onClick={() =>
                                handleRowActionClick(row, "CONSUME")
                              }
                            >
                              <PackageCheck size={14} />
                              Consume
                            </button>
                          </>
                        )}
                        {!canAdjust && !canReceive && !canReserve && !canTransfer && (
                          <span className="text-xs text-gray-400">No actions</span>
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

      <Modal ref={actionModal} title="Stock Action" size="max-w-4xl">
        <ActionForm
          actionOptions={actionOptions}
          errors={actionErrors}
          formData={actionFormData}
          handleCancel={handleCancel}
          handleChange={handleChange}
          handleSubmit={handleSubmit}
        />
      </Modal>
    </>
  );
}
