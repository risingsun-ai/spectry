import { z } from 'zod';

export const createSubscriptionSchema = z.object({
  tier: z.enum(['basic', 'standard', 'premium']),
});

export type CreateSubscriptionInput = z.infer<typeof createSubscriptionSchema>;
