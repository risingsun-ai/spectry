import { apiClient } from '@/lib/api-client';
import { TierCard } from '@/components/subscription/TierCard';
import type { SubscriptionTier } from '@/types';

async function getTiers(): Promise<{ tiers: SubscriptionTier[] }> {
  return apiClient.get('/subscriptions');
}

export default async function SubscriptionsPage() {
  const data = await getTiers();

  return (
    <div className="mx-auto max-w-5xl px-4 py-12">
      <div className="text-center">
        <h1 className="text-3xl font-bold text-gray-900">Choose your plan</h1>
        <p className="mt-4 text-lg text-gray-600">
          Unlock premium content with a subscription tier that works for you.
        </p>
      </div>

      <div className="mt-12 grid grid-cols-1 gap-8 sm:grid-cols-3">
        {data.tiers.map((tier) => (
          <TierCard key={tier.id} tier={tier} />
        ))}
      </div>
    </div>
  );
}
