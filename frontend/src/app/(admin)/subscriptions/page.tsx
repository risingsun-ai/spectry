'use client';

import { useEffect, useState } from 'react';
import { useSession } from 'next-auth/react';

export default function AdminSubscriptionsPage() {
  const { data: session } = useSession();
  const [subscriptions, setSubscriptions] = useState<Record<string, unknown>[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchSubscriptions() {
      const token = (session?.user as Record<string, unknown>)?.accessToken as string;
      try {
        const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/admin/subscriptions`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        if (res.ok) {
          const data = await res.json();
          setSubscriptions(data.subscriptions);
        }
      } finally {
        setLoading(false);
      }
    }
    if (session) fetchSubscriptions();
  }, [session]);

  if (loading) return <p>Loading...</p>;

  return (
    <div>
      <h1 className="text-2xl font-bold text-gray-900">Subscriptions</h1>

      <div className="mt-6 overflow-hidden rounded-lg border border-gray-200">
        <table className="min-w-full divide-y divide-gray-200">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-medium uppercase text-gray-500">User</th>
              <th className="px-6 py-3 text-left text-xs font-medium uppercase text-gray-500">Tier</th>
              <th className="px-6 py-3 text-left text-xs font-medium uppercase text-gray-500">Status</th>
              <th className="px-6 py-3 text-left text-xs font-medium uppercase text-gray-500">Start</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-200 bg-white">
            {subscriptions.map((sub) => (
              <tr key={String(sub.id)}>
                <td className="whitespace-nowrap px-6 py-4 text-sm text-gray-900">{String((sub.user as Record<string, unknown>)?.email || '')}</td>
                <td className="whitespace-nowrap px-6 py-4 text-sm text-gray-600">{String(sub.tier)}</td>
                <td className="whitespace-nowrap px-6 py-4 text-sm text-gray-600">{String(sub.status)}</td>
                <td className="whitespace-nowrap px-6 py-4 text-sm text-gray-600">{String(sub.startDate || '')}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
