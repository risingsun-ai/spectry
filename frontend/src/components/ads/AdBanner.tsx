'use client';

import { useSession } from 'next-auth/react';
import { useEffect, useState } from 'react';
import type { Ad } from '@/types';

interface AdBannerProps {
  placement?: 'header' | 'sidebar' | 'inline' | 'footer';
}

export function AdBanner({ placement = 'sidebar' }: AdBannerProps) {
  const { data: session } = useSession();
  const user = session?.user as Record<string, unknown> | undefined;
  const [ads, setAds] = useState<Ad[]>([]);

  useEffect(() => {
    if (user?.subscriptionTier === 'premium') return;

    async function fetchAds() {
      try {
        const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/ads?placement=${placement}`);
        if (res.ok) {
          const data = await res.json();
          setAds(data.ads || []);
        }
      } catch {
        // fail silently
      }
    }
    fetchAds();
  }, [placement, user?.subscriptionTier]);

  if (user?.subscriptionTier === 'premium' || ads.length === 0) {
    return null;
  }

  const ad = ads[0];

  return (
    <div className="rounded-lg border border-gray-200 bg-gray-50 p-4">
      <p className="mb-2 text-xs text-gray-400 uppercase">Sponsored</p>
      <a
        href={ad.linkUrl}
        target="_blank"
        rel="noopener noreferrer"
        className="block"
      >
        <img
          src={ad.imageUrl}
          alt={ad.title}
          className="h-auto w-full rounded"
        />
        <p className="mt-2 text-sm font-medium text-gray-700">{ad.title}</p>
      </a>
    </div>
  );
}
