import { z } from 'zod';

export const createDonationSchema = z.object({
  donorName: z.string().min(1).max(255),
  donorEmail: z.string().email(),
  amount: z.number().positive('Amount must be greater than 0'),
  currency: z.string().default('USD'),
  message: z.string().max(500).optional(),
  isAnonymous: z.boolean().default(false),
  userId: z.string().uuid().optional(),
});

export type CreateDonationInput = z.infer<typeof createDonationSchema>;
