'use client';

import { useSession } from 'next-auth/react';
import { signIn } from 'next-auth/react';
import type { SubscriptionTier } from '@/types';

interface TierCardProps {
  tier: SubscriptionTier;
}

export function TierCard({ tier }: TierCardProps) {
  const { data: session } = useSession();

  async function handleSubscribe() {
    if (!session) {
      signIn(undefined, { callbackUrl: '/subscriptions' });
      return;
    }

    const token = (session.user as Record<string, unknown>).accessToken as string;
    try {
      const result = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/subscriptions`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ tier: tier.id }),
      });
      const data = await result.json();
      if (data.checkoutUrl) {
        window.location.href = data.checkoutUrl;
      }
    } catch {
      // handle error
    }
  }

  return (
    <div className="flex flex-col rounded-lg border border-gray-200 p-8 shadow-sm">
      <h3 className="text-xl font-semibold text-gray-900">{tier.name}</h3>
      <div className="mt-4">
        <span className="text-4xl font-bold">${tier.price}</span>
        <span className="text-sm text-gray-500">/{tier.interval}</span>
      </div>

      <ul className="mt-6 flex-1 space-y-3">
        {tier.features.map((feature) => (
          <li key={feature} className="flex items-start gap-2 text-sm text-gray-600">
            <svg className="mt-0.5 h-5 w-5 shrink-0 text-green-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
            </svg>
            {feature}
          </li>
        ))}
      </ul>

      <button
        onClick={handleSubscribe}
        className="mt-8 w-full rounded-md bg-primary-600 px-4 py-2 text-sm font-medium text-white hover:bg-primary-700 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:ring-offset-2"
      >
        Subscribe
      </button>
    </div>
  );
}
