export default function AdminDashboardPage() {
  return (
    <div>
      <h1 className="text-2xl font-bold text-gray-900">Dashboard</h1>
      <p className="mt-2 text-gray-600">Welcome to the admin dashboard.</p>

      <div className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-3">
        <div className="rounded-lg border border-gray-200 p-6">
          <p className="text-sm text-gray-600">Total Users</p>
          <p className="mt-1 text-3xl font-bold text-gray-900">—</p>
        </div>
        <div className="rounded-lg border border-gray-200 p-6">
          <p className="text-sm text-gray-600">Published Posts</p>
          <p className="mt-1 text-3xl font-bold text-gray-900">—</p>
        </div>
        <div className="rounded-lg border border-gray-200 p-6">
          <p className="text-sm text-gray-600">Active Subscriptions</p>
          <p className="mt-1 text-3xl font-bold text-gray-900">—</p>
        </div>
      </div>
    </div>
  );
}
