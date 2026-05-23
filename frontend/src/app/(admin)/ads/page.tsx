'use client';

import { useEffect, useState } from 'react';
import { useSession } from 'next-auth/react';

export default function AdminAdsPage() {
  const { data: session } = useSession();
  const [ads, setAds] = useState<Record<string, unknown>[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchAds() {
      const token = (session?.user as Record<string, unknown>)?.accessToken as string;
      try {
        const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/ads`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        if (res.ok) {
          const data = await res.json();
          setAds(data.ads || []);
        }
      } finally {
        setLoading(false);
      }
    }
    if (session) fetchAds();
  }, [session]);

  if (loading) return <p>Loading...</p>;

  return (
    <div>
      <h1 className="text-2xl font-bold text-gray-900">Ads</h1>

      <div className="mt-6 overflow-hidden rounded-lg border border-gray-200">
        <table className="min-w-full divide-y divide-gray-200">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-medium uppercase text-gray-500">Title</th>
              <th className="px-6 py-3 text-left text-xs font-medium uppercase text-gray-500">Placement</th>
              <th className="px-6 py-3 text-left text-xs font-medium uppercase text-gray-500">Active</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-200 bg-white">
            {ads.map((ad) => (
              <tr key={String(ad.id)}>
                <td className="whitespace-nowrap px-6 py-4 text-sm font-medium text-gray-900">{String(ad.title)}</td>
                <td className="whitespace-nowrap px-6 py-4 text-sm text-gray-600">{String(ad.placement)}</td>
                <td className="whitespace-nowrap px-6 py-4 text-sm text-gray-600">{String(ad.active)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
