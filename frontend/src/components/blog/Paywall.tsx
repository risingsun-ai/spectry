import Link from 'next/link';

interface PaywallProps {
  accessLevel: string;
  preview: string;
}

export function Paywall({ accessLevel, preview }: PaywallProps) {
  return (
    <div className="mt-8">
      <p className="text-gray-600">{preview}...</p>

      <div className="mt-8 rounded-lg border-2 border-dashed border-gray-300 bg-gray-50 p-8 text-center">
        <svg
          className="mx-auto h-12 w-12 text-gray-400"
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={1.5}
            d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z"
          />
        </svg>
        <h3 className="mt-4 text-lg font-semibold text-gray-900">
          Premium Content
        </h3>
        <p className="mt-2 text-sm text-gray-600">
          This post requires a <span className="font-medium capitalize">{accessLevel}</span>{' '}
          subscription to read in full.
        </p>
        <Link
          href="/subscriptions"
          className="mt-6 inline-block rounded-md bg-primary-600 px-6 py-2 text-sm font-medium text-white hover:bg-primary-700"
        >
          Upgrade to access
        </Link>
      </div>
    </div>
  );
}
