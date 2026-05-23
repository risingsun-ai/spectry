export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-screen">
      <aside className="w-64 border-r border-gray-200 bg-gray-50">
        <div className="p-6">
          <h2 className="text-lg font-semibold text-gray-900">Admin</h2>
        </div>
        <nav className="space-y-1 px-3">
          <a href="/admin" className="block rounded-md px-3 py-2 text-sm font-medium text-gray-700 hover:bg-gray-100">
            Dashboard
          </a>
          <a href="/admin/users" className="block rounded-md px-3 py-2 text-sm font-medium text-gray-700 hover:bg-gray-100">
            Users
          </a>
          <a href="/admin/posts" className="block rounded-md px-3 py-2 text-sm font-medium text-gray-700 hover:bg-gray-100">
            Posts
          </a>
          <a href="/admin/subscriptions" className="block rounded-md px-3 py-2 text-sm font-medium text-gray-700 hover:bg-gray-100">
            Subscriptions
          </a>
          <a href="/admin/ads" className="block rounded-md px-3 py-2 text-sm font-medium text-gray-700 hover:bg-gray-100">
            Ads
          </a>
          <a href="/admin/donations" className="block rounded-md px-3 py-2 text-sm font-medium text-gray-700 hover:bg-gray-100">
            Donations
          </a>
        </nav>
      </aside>
      <main className="flex-1 p-8">{children}</main>
    </div>
  );
}
