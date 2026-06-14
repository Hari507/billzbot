import { useEffect } from "react";
import { CheckCircle2, ChevronLeft, ChevronRight, RotateCcw, Search, XCircle } from "lucide-react";
import { cn } from "@/lib/utils";
import { useStockReservationStore } from "@/store/useStockReservationStore";
import { useConfirm } from "@/components/AlertProvider";

function EmptyValue() {
  return <span className="text-gray-400">-</span>;
}

function statusClass(status) {
  if (status === "ACTIVE") return "bg-green-100 text-green-700";
  if (status === "CONSUMED") return "bg-blue-100 text-blue-700";
  return "bg-gray-100 text-gray-700";
}

export default function StockReservationsPage() {
  const confirmAction = useConfirm();
  const data = useStockReservationStore((state) => state.data || []);
  const error = useStockReservationStore((state) => state.error);
  const search = useStockReservationStore((state) => state.search);
  const page = useStockReservationStore((state) => state.page);
  const limit = useStockReservationStore((state) => state.limit);
  const total = useStockReservationStore((state) => state.total);
  const totalPages = useStockReservationStore((state) => state.totalPages);
  const setSearch = useStockReservationStore((state) => state.setSearch);
  const setPage = useStockReservationStore((state) => state.setPage);
  const fetchStockReservations = useStockReservationStore(
    (state) => state.fetchStockReservations,
  );
  const releaseReservation = useStockReservationStore(
    (state) => state.releaseReservation,
  );
  const consumeReservation = useStockReservationStore(
    (state) => state.consumeReservation,
  );
  const cancelReservation = useStockReservationStore(
    (state) => state.cancelReservation,
  );

  const handleRelease = async (reservation) => {
    if (!(await confirmAction("Release this reservation back to available stock?"))) {
      return;
    }

    await releaseReservation(reservation.id);
  };

  const handleConsume = async (reservation) => {
    if (!(await confirmAction("Consume this reservation and reduce on-hand stock?"))) {
      return;
    }

    await consumeReservation(reservation.id);
  };

  const handleCancel = async (reservation) => {
    if (!(await confirmAction("Cancel this reservation and release its stock?"))) {
      return;
    }

    await cancelReservation(reservation.id);
  };

  useEffect(() => {
    fetchStockReservations();
  }, [fetchStockReservations]);

  const showingStart = total === 0 ? 0 : (page - 1) * limit + 1;
  const showingEnd = Math.min(page * limit, total);

  return (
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
      </div>

      {error && (
        <div className="border-b border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {error}
        </div>
      )}

      <div className="overflow-x-auto">
        {data.length === 0 ? (
          <div className="flex min-h-40 items-center justify-center">
            <p className="text-sm text-gray-500">No reservations yet.</p>
          </div>
        ) : (
          <table className="w-full text-left text-sm">
            <thead className="bg-gray-50 text-xs uppercase text-gray-500">
              <tr>
                <th className="px-4 py-3 font-medium">SO Item</th>
                <th className="px-4 py-3 font-medium">Product</th>
                <th className="px-4 py-3 font-medium">Warehouse</th>
                <th className="px-4 py-3 font-medium">Batch / Serial</th>
                <th className="px-4 py-3 font-medium">Qty</th>
                <th className="px-4 py-3 font-medium">Status</th>
                <th className="w-56 px-4 py-3 font-medium">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {data.map((reservation) => {
                const isActive = reservation.status === "ACTIVE";

                return (
                  <tr className="hover:bg-gray-50" key={reservation.id}>
                    <td className="px-4 py-3 font-medium text-gray-900">
                      {reservation.salesOrderItemId}
                    </td>
                    <td className="px-4 py-3">
                      <div className="font-medium text-gray-900">
                        {reservation.product?.name ||
                          `Product #${reservation.productId}`}
                      </div>
                      <div className="mt-1 text-xs text-gray-500">
                        {reservation.product?.sku || <EmptyValue />}
                      </div>
                    </td>
                    <td className="px-4 py-3 text-gray-600">
                      {reservation.warehouse?.name ||
                        `Warehouse #${reservation.warehouseId}`}
                    </td>
                    <td className="px-4 py-3 text-gray-600">
                      <div>
                        Batch:{" "}
                        {reservation.batch?.batchNumber ||
                          reservation.batchId || <EmptyValue />}
                      </div>
                      <div className="mt-1">
                        Serial: {reservation.serialId || <EmptyValue />}
                      </div>
                    </td>
                    <td className="px-4 py-3 font-medium text-gray-900">
                      {reservation.quantityReserved}
                    </td>
                    <td className="px-4 py-3">
                      <span
                        className={cn(
                          "rounded-sm px-2 py-1 text-xs font-medium",
                          statusClass(reservation.status),
                        )}
                      >
                        {reservation.status}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      {isActive ? (
                        <div className="flex flex-wrap gap-2">
                          <button
                            type="button"
                            className="inline-flex items-center gap-1 rounded-sm border border-gray-300 px-2 py-1 text-xs font-medium text-gray-700 hover:bg-gray-50"
                            onClick={() => handleRelease(reservation)}
                          >
                            <RotateCcw size={14} />
                            Release
                          </button>
                          <button
                            type="button"
                            className="inline-flex items-center gap-1 rounded-sm border border-green-300 px-2 py-1 text-xs font-medium text-green-700 hover:bg-green-50"
                            onClick={() => handleConsume(reservation)}
                          >
                            <CheckCircle2 size={14} />
                            Consume
                          </button>
                          <button
                            type="button"
                            className="inline-flex items-center gap-1 rounded-sm border border-red-300 px-2 py-1 text-xs font-medium text-red-700 hover:bg-red-50"
                            onClick={() => handleCancel(reservation)}
                          >
                            <XCircle size={14} />
                            Cancel
                          </button>
                        </div>
                      ) : (
                        <span className="text-sm text-gray-400">No actions</span>
                      )}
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
  );
}
