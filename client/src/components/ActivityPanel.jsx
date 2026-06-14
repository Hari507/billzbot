const activities = [
  "New customer registered",
  "Order #1284 completed",
  "Payment received",
  "Inventory updated",
  "Refund request opened",
];

export default function ActivityPanel() {
  return (
    <div className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
      <h3 className="font-semibold text-gray-900">Recent Activity</h3>

      <div className="mt-4 space-y-4">
        {activities.map((activity) => (
          <div key={activity} className="flex gap-3">
            <div className="mt-1 h-2 w-2 rounded-full bg-blue-500" />
            <p className="text-sm text-gray-600">{activity}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
