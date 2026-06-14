import { useEffect, useMemo, useState } from "react";
import {
  IndianRupee,
  Play,
  Plus,
  Printer,
  RefreshCw,
  Search,
  Trash,
  XCircle,
} from "lucide-react";
import { useNavigate } from "react-router-dom";
import { cn } from "@/lib/utils";
import { printReceipt } from "@/pages/pos/receipt";
import { useAuthStore } from "@/store/useAuthStore";
import { usePosBillingStore } from "@/store/usePosBillingStore";
import { useSettingsStore } from "@/store/useSettingsStore";
import { useConfirm } from "@/components/AlertProvider";

function Money({ value }) {
  return (
    <span className="inline-flex items-center">
      <IndianRupee aria-hidden="true" className="mr-1 size-4 text-gray-400" />
      {Number(value || 0).toFixed(2)}
    </span>
  );
}

function formatDate(value) {
  if (!value) return "-";
  return new Intl.DateTimeFormat("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  }).format(new Date(value));
}

function statusClass(status) {
  if (status === "HELD") return "bg-amber-100 text-amber-700";
  if (status === "PAID") return "bg-green-100 text-green-700";
  if (status === "CANCELLED") return "bg-red-100 text-red-700";
  return "bg-gray-100 text-gray-700";
}

export default function PosBillsPage() {
  const confirmAction = useConfirm();
  const navigate = useNavigate();
  const [search, setSearch] = useState("");
  const bills = usePosBillingStore((state) => state.bills);
  const loadingBills = usePosBillingStore((state) => state.loadingBills);
  const cancelling = usePosBillingStore((state) => state.cancelling);
  const error = usePosBillingStore((state) => state.error);
  const fetchBills = usePosBillingStore((state) => state.fetchBills);
  const cancelExistingBill = usePosBillingStore(
    (state) => state.cancelExistingBill,
  );
  const discardHeldBill = usePosBillingStore((state) => state.discardHeldBill);
  const loadHeldBill = usePosBillingStore((state) => state.loadHeldBill);
  const resetBill = usePosBillingStore((state) => state.resetBill);
  const settings = useSettingsStore((state) => state.data);
  const fetchSettings = useSettingsStore((state) => state.fetchSettings);
  const can = useAuthStore((state) => state.hasPermission);
  const canCreateBill = can("invoices.create");
  const canContinueHeldBills = can("invoices.create");
  const canDiscardHeldBills = can("invoices.delete");
  const canCancelBills = can("invoices.update");

  useEffect(() => {
    fetchBills();
  }, [fetchBills]);

  useEffect(() => {
    fetchSettings();
  }, [fetchSettings]);

  const filteredBills = useMemo(() => {
    const term = search.trim().toLowerCase();
    if (!term) return bills;

    return bills.filter((bill) => {
      const customerName = bill.customer
        ? `${bill.customer.firstName} ${bill.customer.lastName}`
        : "";
      return [bill.invoiceNumber, bill.paymentStatus, customerName]
        .filter(Boolean)
        .some((value) => String(value).toLowerCase().includes(term));
    });
  }, [bills, search]);

  const handleContinue = (bill) => {
    loadHeldBill(bill);
    navigate("/pos/bill");
  };

  const handleNewBill = () => {
    resetBill();
    navigate("/pos/bill");
  };

  const handleDiscard = async (bill) => {
    if (!(await confirmAction("Discard this held bill?"))) return;
    await discardHeldBill(bill.id);
  };

  const handleCancelBill = async (bill) => {
    if (!(await confirmAction("Cancel this bill and restore its stock?"))) return;
    await cancelExistingBill(bill.id);
  };

  return (
    <div className="rounded-sm border border-gray-200 bg-white">
      <div className="flex flex-col gap-3 rounded-sm border-b border-gray-200 p-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative w-full sm:w-72">
          <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400">
            <Search size={20} />
          </span>
          <input
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search bills..."
            className="w-full rounded-sm border border-gray-300 py-2 pl-10 pr-3 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20"
          />
        </div>

        <div className="flex flex-wrap gap-2">
          {canCreateBill && (
            <button
              type="button"
              onClick={handleNewBill}
              className="inline-flex items-center justify-center gap-2 rounded-sm bg-gray-700 px-4 py-2 text-sm font-medium text-white hover:bg-gray-800"
            >
              <Plus size={16} />
              New Bill
            </button>
          )}
          <button
            type="button"
            onClick={fetchBills}
            className="inline-flex items-center justify-center gap-2 rounded-sm border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50"
          >
            <RefreshCw size={16} />
            Refresh
          </button>
        </div>
      </div>

      {error && (
        <div className="border-b border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {error}
        </div>
      )}

      <div className="overflow-x-auto">
        {loadingBills ? (
          <div className="flex min-h-40 items-center justify-center">
            <p className="text-sm text-gray-500">Loading POS bills...</p>
          </div>
        ) : filteredBills.length === 0 ? (
          <div className="flex min-h-40 items-center justify-center">
            <p className="text-sm text-gray-500">No POS bills found.</p>
          </div>
        ) : (
          <table className="w-full text-left text-sm">
            <thead className="bg-gray-50 text-xs uppercase text-gray-500">
              <tr>
                <th className="px-4 py-3 font-medium">Bill</th>
                <th className="px-4 py-3 font-medium">Customer</th>
                <th className="px-4 py-3 font-medium">Date</th>
                <th className="px-4 py-3 font-medium">Billed By</th>
                <th className="px-4 py-3 font-medium">Items</th>
                <th className="px-4 py-3 font-medium">Total</th>
                <th className="px-4 py-3 font-medium">Bill Status</th>
                <th className="w-48 px-4 py-3 font-medium">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {filteredBills.map((bill) => (
                <tr className="hover:bg-gray-50" key={bill.id}>
                  <td className="px-4 py-3 font-medium text-gray-900">
                    {bill.invoiceNumber}
                  </td>
                  <td className="px-4 py-3 text-gray-600">
                    {bill.customer
                      ? `${bill.customer.firstName} ${bill.customer.lastName}`
                      : "-"}
                  </td>
                  <td className="px-4 py-3 text-gray-600">
                    {formatDate(bill.invoiceDate || bill.createdAt)}
                  </td>
                  <td className="px-4 py-3 text-gray-600">
                    {bill.billedBy?.name || "-"}
                  </td>
                  <td className="px-4 py-3 text-gray-600">
                    {bill.items?.length || 0}
                  </td>
                  <td className="px-4 py-3 font-medium text-gray-900">
                    <Money value={bill.grandTotal} />
                  </td>
                  <td className="px-4 py-3">
                    <span
                      className={cn(
                        "rounded-sm px-2 py-1 text-xs font-medium",
                        statusClass(bill.paymentStatus),
                      )}
                    >
                      {bill.paymentStatus}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    {bill.paymentStatus === "HELD" ? (
                      <div className="flex flex-wrap gap-2">
                        {canContinueHeldBills && (
                          <button
                            type="button"
                            onClick={() => handleContinue(bill)}
                            className="inline-flex items-center gap-1 rounded-sm border border-blue-200 px-2 py-1 text-xs font-medium text-blue-700 hover:bg-blue-50"
                          >
                            <Play size={13} />
                            Continue
                          </button>
                        )}
                        {canDiscardHeldBills && (
                          <button
                            type="button"
                            onClick={() => handleDiscard(bill)}
                            className="inline-flex items-center gap-1 rounded-sm border border-red-200 px-2 py-1 text-xs font-medium text-red-700 hover:bg-red-50"
                          >
                            <Trash size={13} />
                            Discard
                          </button>
                        )}
                      </div>
                    ) : (
                      <div className="flex flex-wrap gap-2">
                        {bill.paymentStatus === "PAID" && (
                          <button
                            type="button"
                            onClick={() => printReceipt(bill, settings)}
                            className="inline-flex items-center gap-1 rounded-sm border border-gray-300 px-2 py-1 text-xs font-medium text-gray-700 hover:bg-gray-50"
                          >
                            <Printer size={13} />
                            Print
                          </button>
                        )}
                        {bill.paymentStatus === "UNPAID" &&
                          canCancelBills && (
                            <button
                              type="button"
                              disabled={cancelling}
                              onClick={() => handleCancelBill(bill)}
                              className="inline-flex items-center gap-1 rounded-sm border border-red-200 px-2 py-1 text-xs font-medium text-red-700 hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-60"
                            >
                              <XCircle size={13} />
                              Cancel
                            </button>
                          )}
                      </div>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
