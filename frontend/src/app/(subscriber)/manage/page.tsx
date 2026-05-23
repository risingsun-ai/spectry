'use client';

import { useSession } from 'next-auth/react';
import { apiClient } from '@/lib/api-client';
import { tierDisplayName } from '@/lib/utils';
import { useState } from 'react';

export default function ManageSubscriptionPage() {
  const { data: session } = useSession();
  const user = session?.user as Record<string, unknown> | undefined;
  const [loading, setLoading] = useState(false);

  async function handleManage() {
    setLoading(true);
    try {
      const token = user?.accessToken as string;
      const result = await apiClient.post<{ portalUrl: string }>('/subscriptions/manage', {}, token);
      window.location.href = result.portalUrl;
    } catch {
      // handle error
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="mx-auto max-w-2xl px-4 py-12">
      <h1 className="text-2xl font-bold text-gray-900">Manage Subscription</h1>

      <div className="mt-6 rounded-lg border border-gray-200 p-6">
        <p className="text-sm text-gray-600">Current tier</p>
        <p className="mt-1 text-2xl font-semibold text-gray-900">
          {tierDisplayName(String(user?.subscriptionTier || 'none'))}
        </p>

        <button
          onClick={handleManage}
          disabled={loading}
          className="mt-6 rounded-md bg-primary-600 px-4 py-2 text-sm font-medium text-white hover:bg-primary-700 disabled:opacity-50"
        >
          {loading ? 'Loading...' : 'Manage in Stripe'}
        </button>
      </div>
    </div>
  );
}
