import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatDate(date: string | Date): string {
  return new Intl.DateTimeFormat('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  }).format(new Date(date));
}

export function tierDisplayName(tier: string): string {
  const map: Record<string, string> = {
    none: 'Free',
    basic: 'Basic',
    standard: 'Standard',
    premium: 'Premium',
  };
  return map[tier] || tier;
}

export function tierPriority(tier: string): number {
  const map: Record<string, number> = {
    none: 0,
    basic: 1,
    standard: 2,
    premium: 3,
  };
  return map[tier] ?? 0;
}

export function canAccessContent(userTier: string, contentAccessLevel: string): boolean {
  return tierPriority(userTier) >= tierPriority(contentAccessLevel);
}
