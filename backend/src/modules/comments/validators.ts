import { z } from 'zod';

export const createCommentSchema = z.object({
  postId: z.string().uuid(),
  body: z.string().min(5, 'Comment must be at least 5 characters'),
});

export type CreateCommentInput = z.infer<typeof createCommentSchema>;
