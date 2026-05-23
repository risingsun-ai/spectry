import { z } from 'zod';

export const listPostsQuerySchema = z.object({
  categoryId: z.string().uuid().optional(),
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(50).default(10),
  accessLevel: z.enum(['basic', 'standard', 'premium']).optional(),
});

export const getPostBySlugSchema = z.object({
  slug: z.string().min(1),
});

export type ListPostsQuery = z.infer<typeof listPostsQuerySchema>;
