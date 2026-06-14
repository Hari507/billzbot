export default function StatCard({ label, value, change }) {
  return (
    <div className="rounded-md border border-gray-200 bg-white p-6 shadow-sm transition hover:shadow-md dark:border-gray-800 dark:bg-gray-900">
      <p className="text-sm text-gray-500 dark:text-gray-400">{label}</p>

      <div className="mt-2 flex items-end justify-between">
        <p className="text-2xl font-semibold text-gray-900 dark:text-white">
          {value}
        </p>
        <span className="text-sm font-medium text-green-600 dark:text-green-400">
          {change}
        </span>
      </div>
    </div>
  );
}
