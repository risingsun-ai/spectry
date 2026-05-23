'use client';

import Link from 'next/link';
import { useSession, signOut } from 'next-auth/react';
import { tierDisplayName } from '@/lib/utils';

export function Header() {
  const { data: session } = useSession();
  const user = session?.user as Record<string, unknown> | undefined;

  return (
    <header className="border-b border-gray-200 bg-white">
      <nav className="mx-auto flex max-w-7xl items-center justify-between px-4 py-4 sm:px-6 lg:px-8">
        <div className="flex items-center gap-8">
          <Link href="/" className="text-xl font-bold text-gray-900">
            Subscription Blog
          </Link>
          <div className="hidden items-center gap-6 sm:flex">
            <Link href="/blog" className="text-sm font-medium text-gray-600 hover:text-gray-900">
              Blog
            </Link>
            <Link href="/subscriptions" className="text-sm font-medium text-gray-600 hover:text-gray-900">
              Pricing
            </Link>
          </div>
        </div>

        <div className="flex items-center gap-4">
          {session ? (
            <>
              {user?.role === 'admin' && (
                <Link href="/admin" className="text-sm font-medium text-gray-600 hover:text-gray-900">
                  Admin
                </Link>
              )}
              <span className="text-sm text-gray-500">
                {tierDisplayName(String(user?.subscriptionTier || 'none'))}
              </span>
              <Link href="/profile" className="text-sm font-medium text-primary-600 hover:text-primary-500">
                Profile
              </Link>
              <button
                onClick={() => signOut({ callbackUrl: '/' })}
                className="text-sm font-medium text-gray-600 hover:text-gray-900"
              >
                Sign out
              </button>
            </>
          ) : (
            <>
              <Link href="/signin" className="text-sm font-medium text-gray-600 hover:text-gray-900">
                Sign in
              </Link>
              <Link
                href="/signup"
                className="rounded-md bg-primary-600 px-4 py-2 text-sm font-medium text-white hover:bg-primary-700"
              >
                Sign up
              </Link>
            </>
          )}
        </div>
      </nav>
    </header>
  );
}
