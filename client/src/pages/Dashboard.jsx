import { useEffect, useState } from "react";
import api from "@/api/axiosInstance";
import StatCard from "@/components/StatCard";

function money(value) {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 2,
  }).format(Number(value || 0));
}

function number(value) {
  return new Intl.NumberFormat("en-IN").format(Number(value || 0));
}

function formatDate(value) {
  if (!value) return "-";
  return new Intl.DateTimeFormat("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  }).format(new Date(value));
}

export default function Dashboard() {
  const [dashboard, setDashboard] = useState(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let isMounted = true;

    async function fetchDashboard() {
      setLoading(true);
      setError("");

      try {
        const response = await api.get("reports/dashboard");
        if (isMounted) setDashboard(response.data);
      } catch (fetchError) {
        if (!isMounted) return;
        setError(
          fetchError.response?.data?.message ||
            "Could not load dashboard statistics.",
        );
      } finally {
        if (isMounted) setLoading(false);
      }
    }

    fetchDashboard();

    return () => {
      isMounted = false;
    };
  }, []);

  const summary = dashboard?.summary || {};
  const isAdmin = dashboard?.scope === "admin";
  const stats = [
    {
      label: "Revenue",
      value: money(summary.total_revenue),
      change: `${money(summary.today_revenue)} today`,
    },
    {
      label: "Paid Bills",
      value: number(summary.paid_bills),
      change: `${number(summary.total_bills)} total`,
    },
    {
      label: "Pending Bills",
      value: number(summary.pending_bills),
      change: isAdmin ? "All users" : "Your bills",
    },
    {
      label: "Average Bill",
      value: money(summary.average_bill_value),
      change: `${money(summary.month_revenue)} this month`,
    },
  ];

  return (
    <section className="space-y-6 p-4 sm:p-6">
      <div className="flex flex-col gap-1">
        <h1 className="text-xl font-semibold text-gray-900">Dashboard</h1>
        <p className="text-sm text-gray-500">
          {isAdmin ? "Full billing statistics" : "Your billing statistics"}
        </p>
      </div>

      {error && (
        <div className="rounded-sm border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {error}
        </div>
      )}

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {stats.map((stat) => (
          <StatCard
            key={stat.label}
            label={stat.label}
            value={loading ? "..." : stat.value}
            change={loading ? "" : stat.change}
          />
        ))}
      </div>

      {isAdmin && (
        <div className="rounded-sm border border-gray-200 bg-white">
          <div className="border-b border-gray-200 px-4 py-3">
            <h2 className="text-sm font-semibold text-gray-900">
              Billing By User
            </h2>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-gray-50 text-xs uppercase text-gray-500">
                <tr>
                  <th className="px-4 py-3 font-medium">User</th>
                  <th className="px-4 py-3 font-medium">Bills</th>
                  <th className="px-4 py-3 font-medium">Paid</th>
                  <th className="px-4 py-3 font-medium">Revenue</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {(dashboard?.byUser || []).map((user) => (
                  <tr key={user.userId || "unassigned"}>
                    <td className="px-4 py-3 font-medium text-gray-900">
                      {user.userName}
                    </td>
                    <td className="px-4 py-3 text-gray-600">
                      {number(user.totalBills)}
                    </td>
                    <td className="px-4 py-3 text-gray-600">
                      {number(user.paidBills)}
                    </td>
                    <td className="px-4 py-3 font-medium text-gray-900">
                      {money(user.revenue)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      <div className="rounded-sm border border-gray-200 bg-white">
        <div className="border-b border-gray-200 px-4 py-3">
          <h2 className="text-sm font-semibold text-gray-900">Recent Bills</h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-gray-50 text-xs uppercase text-gray-500">
              <tr>
                <th className="px-4 py-3 font-medium">Bill</th>
                <th className="px-4 py-3 font-medium">Date</th>
                {isAdmin && <th className="px-4 py-3 font-medium">User</th>}
                <th className="px-4 py-3 font-medium">Status</th>
                <th className="px-4 py-3 font-medium">Total</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {(dashboard?.recentBills || []).map((bill) => (
                <tr key={bill.id}>
                  <td className="px-4 py-3 font-medium text-gray-900">
                    {bill.invoiceNumber}
                  </td>
                  <td className="px-4 py-3 text-gray-600">
                    {formatDate(bill.invoiceDate)}
                  </td>
                  {isAdmin && (
                    <td className="px-4 py-3 text-gray-600">
                      {bill.billedByName || "Unassigned"}
                    </td>
                  )}
                  <td className="px-4 py-3 text-gray-600">
                    {bill.paymentStatus}
                  </td>
                  <td className="px-4 py-3 font-medium text-gray-900">
                    {money(bill.grandTotal)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </section>
  );
}
