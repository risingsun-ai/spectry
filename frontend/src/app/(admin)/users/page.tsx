'use client';

import { useEffect, useState } from 'react';
import { useSession } from 'next-auth/react';
import type { User } from '@/types';

export default function AdminUsersPage() {
  const { data: session } = useSession();
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchUsers() {
      const token = (session?.user as Record<string, unknown>)?.accessToken as string;
      try {
        const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/admin/users`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        if (res.ok) {
          const data = await res.json();
          setUsers(data.users);
        }
      } finally {
        setLoading(false);
      }
    }
    if (session) fetchUsers();
  }, [session]);

  if (loading) return <p>Loading...</p>;

  return (
    <div>
      <h1 className="text-2xl font-bold text-gray-900">Users</h1>

      <div className="mt-6 overflow-hidden rounded-lg border border-gray-200">
        <table className="min-w-full divide-y divide-gray-200">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-medium uppercase text-gray-500">Email</th>
              <th className="px-6 py-3 text-left text-xs font-medium uppercase text-gray-500">Name</th>
              <th className="px-6 py-3 text-left text-xs font-medium uppercase text-gray-500">Role</th>
              <th className="px-6 py-3 text-left text-xs font-medium uppercase text-gray-500">Tier</th>
              <th className="px-6 py-3 text-left text-xs font-medium uppercase text-gray-500">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-200 bg-white">
            {users.map((user) => (
              <tr key={user.id}>
                <td className="whitespace-nowrap px-6 py-4 text-sm text-gray-900">{user.email}</td>
                <td className="whitespace-nowrap px-6 py-4 text-sm text-gray-600">{user.name}</td>
                <td className="whitespace-nowrap px-6 py-4 text-sm text-gray-600">{user.role}</td>
                <td className="whitespace-nowrap px-6 py-4 text-sm text-gray-600">{user.subscriptionTier}</td>
                <td className="whitespace-nowrap px-6 py-4 text-sm">
                  {user.role !== 'admin' && (
                    <button className="text-red-600 hover:text-red-800">Suspend</button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
