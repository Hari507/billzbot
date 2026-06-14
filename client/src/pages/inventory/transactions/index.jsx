import { useEffect } from "react";
import { ChevronLeft, ChevronRight, Search } from "lucide-react";
import { cn } from "@/lib/utils";
import { useInventoryTransactionStore } from "@/store/useInventoryTransactionStore";
import { formatDate } from "../sharedFields";

function EmptyValue() {
  return <span className="text-gray-400">-</span>;
}

function deltaClass(value) {
  if (Number(value) > 0) return "text-green-700";
  if (Number(value) < 0) return "text-red-700";
  return "text-gray-700";
}

export default function InventoryTransactionsPage() {
  const data = useInventoryTransactionStore((state) => state.data || []);
  const search = useInventoryTransactionStore((state) => state.search);
  const page = useInventoryTransactionStore((state) => state.page);
  const limit = useInventoryTransactionStore((state) => state.limit);
  const total = useInventoryTransactionStore((state) => state.total);
  const totalPages = useInventoryTransactionStore((state) => state.totalPages);
  const setSearch = useInventoryTransactionStore((state) => state.setSearch);
  const setPage = useInventoryTransactionStore((state) => state.setPage);
  const fetchInventoryTransactions = useInventoryTransactionStore(
    (state) => state.fetchInventoryTransactions,
  );

  useEffect(() => {
    fetchInventoryTransactions();
  }, [fetchInventoryTransactions]);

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

      <div className="overflow-x-auto">
        {data.length === 0 ? (
          <div className="flex min-h-40 items-center justify-center">
            <p className="text-sm text-gray-500">No stock ledger entries yet.</p>
          </div>
        ) : (
          <table className="w-full text-left text-sm">
            <thead className="bg-gray-50 text-xs uppercase text-gray-500">
              <tr>
                <th className="px-4 py-3 font-medium">Date</th>
                <th className="px-4 py-3 font-medium">Product</th>
                <th className="px-4 py-3 font-medium">Warehouse</th>
                <th className="px-4 py-3 font-medium">Type</th>
                <th className="px-4 py-3 font-medium">Delta</th>
                <th className="px-4 py-3 font-medium">Before / After</th>
                <th className="px-4 py-3 font-medium">Source</th>
                <th className="px-4 py-3 font-medium">Notes</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {data.map((entry) => (
                <tr className="hover:bg-gray-50" key={entry.id}>
                  <td className="px-4 py-3 text-gray-600">
                    {formatDate(entry.createdAt)}
                  </td>
                  <td className="px-4 py-3">
                    <div className="font-medium text-gray-900">
                      {entry.product?.name || `Product #${entry.productId}`}
                    </div>
                    <div className="mt-1 text-xs text-gray-500">
                      {entry.product?.sku || <EmptyValue />}
                    </div>
                  </td>
                  <td className="px-4 py-3 text-gray-600">
                    {entry.warehouse?.name || `Warehouse #${entry.warehouseId}`}
                  </td>
                  <td className="px-4 py-3">
                    <span className="rounded-sm bg-gray-100 px-2 py-1 text-xs font-medium text-gray-700">
                      {entry.transactionType}
                    </span>
                  </td>
                  <td
                    className={cn(
                      "px-4 py-3 font-medium",
                      deltaClass(entry.quantityDelta),
                    )}
                  >
                    {Number(entry.quantityDelta) > 0 ? "+" : ""}
                    {entry.quantityDelta}
                  </td>
                  <td className="px-4 py-3 text-gray-600">
                    {entry.quantityBefore} / {entry.quantityAfter}
                  </td>
                  <td className="px-4 py-3 text-gray-600">
                    {entry.sourceType}
                    {entry.sourceId ? ` #${entry.sourceId}` : ""}
                  </td>
                  <td className="max-w-sm px-4 py-3 text-gray-600">
                    <div className="line-clamp-2">
                      {entry.notes || <EmptyValue />}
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
  );
}
