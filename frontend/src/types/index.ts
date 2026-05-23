export interface User {
  id: string;
  email: string;
  name: string | null;
  image: string | null;
  role: 'user' | 'admin';
  subscriptionTier: 'none' | 'basic' | 'standard' | 'premium';
  emailVerified: string | null;
  createdAt: string;
}

export interface Post {
  id: string;
  title: string;
  slug: string;
  summary: string;
  body?: string;
  coverImage: string | null;
  accessLevel: 'basic' | 'standard' | 'premium';
  published: boolean;
  featured: boolean;
  publishedAt: string | null;
  author: {
    name: string;
    image: string | null;
  };
  category: {
    name: string;
    slug: string;
  } | null;
  commentCount?: number;
  paywall?: boolean;
  preview?: string;
}

export interface Category {
  id: string;
  name: string;
  slug: string;
  description: string | null;
}

export interface Comment {
  id: string;
  body: string;
  author: {
    name: string;
    image: string | null;
  };
  createdAt: string;
  status?: 'pending' | 'approved' | 'rejected';
}

export interface SubscriptionTier {
  id: string;
  name: string;
  price: number;
  currency: string;
  interval: string;
  features: string[];
}

export interface Donation {
  id: string;
  donorName: string;
  donorEmail: string;
  amount: number;
  currency: string;
  message: string | null;
  isAnonymous: boolean;
  createdAt: string;
}

export interface Ad {
  id: string;
  title: string;
  imageUrl: string;
  linkUrl: string;
  placement: 'header' | 'sidebar' | 'inline' | 'footer';
}

export interface PaginatedResponse<T> {
  data: T[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

export interface ApiError {
  error: string;
  code: string;
  details?: Record<string, unknown>;
}
