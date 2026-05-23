'use client';

import { useEffect, useState } from 'react';
import { useSession } from 'next-auth/react';

export default function AdminDonationsPage() {
  const { data: session } = useSession();
  const [donations, setDonations] = useState<Record<string, unknown>[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchDonations() {
      const token = (session?.user as Record<string, unknown>)?.accessToken as string;
      try {
        const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/donations`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        if (res.ok) {
          const data = await res.json();
          setDonations(data.donations || []);
        }
      } finally {
        setLoading(false);
      }
    }
    if (session) fetchDonations();
  }, [session]);

  if (loading) return <p>Loading...</p>;

  return (
    <div>
      <h1 className="text-2xl font-bold text-gray-900">Donations</h1>

      <div className="mt-6 overflow-hidden rounded-lg border border-gray-200">
        <table className="min-w-full divide-y divide-gray-200">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-medium uppercase text-gray-500">Donor</th>
              <th className="px-6 py-3 text-left text-xs font-medium uppercase text-gray-500">Amount</th>
              <th className="px-6 py-3 text-left text-xs font-medium uppercase text-gray-500">Message</th>
              <th className="px-6 py-3 text-left text-xs font-medium uppercase text-gray-500">Date</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-200 bg-white">
            {donations.map((donation) => (
              <tr key={String(donation.id)}>
                <td className="whitespace-nowrap px-6 py-4 text-sm text-gray-900">{String(donation.isAnonymous === true ? 'Anonymous' : donation.donorName || '')}</td>
                <td className="whitespace-nowrap px-6 py-4 text-sm text-gray-600">${String(donation.amount || '0')}</td>
                <td className="px-6 py-4 text-sm text-gray-600">{String(donation.message || '—')}</td>
                <td className="whitespace-nowrap px-6 py-4 text-sm text-gray-600">{String(donation.createdAt || '')}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
