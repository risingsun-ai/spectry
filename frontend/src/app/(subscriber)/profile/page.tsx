'use client';

import { useSession } from 'next-auth/react';
import { tierDisplayName } from '@/lib/utils';
import Link from 'next/link';

export default function ProfilePage() {
  const { data: session } = useSession();
  const user = session?.user as Record<string, unknown> | undefined;

  return (
    <div className="mx-auto max-w-2xl px-4 py-12">
      <h1 className="text-2xl font-bold text-gray-900">Profile</h1>

      <div className="mt-6 space-y-4">
        <div className="rounded-lg border border-gray-200 p-6">
          <p className="text-sm text-gray-600">Name</p>
          <p className="mt-1 text-lg font-medium text-gray-900">{user?.name || 'Not set'}</p>
        </div>

        <div className="rounded-lg border border-gray-200 p-6">
          <p className="text-sm text-gray-600">Email</p>
          <p className="mt-1 text-lg font-medium text-gray-900">{user?.email || 'Not set'}</p>
        </div>

        <div className="rounded-lg border border-gray-200 p-6">
          <p className="text-sm text-gray-600">Subscription Tier</p>
          <p className="mt-1 text-lg font-medium text-gray-900">
            {tierDisplayName(String(user?.subscriptionTier || 'none'))}
          </p>
          <Link
            href="/manage"
            className="mt-3 inline-block text-sm text-primary-600 hover:text-primary-500"
          >
            Manage subscription
          </Link>
        </div>
      </div>
    </div>
  );
}
