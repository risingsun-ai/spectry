import { Router } from 'express';
import { authenticate, requireAdmin } from '../../middleware/auth';
import { validate } from '../../middleware/validate';
import { z } from 'zod';
import { AdminController } from './controller';

const router = Router();
const adminController = new AdminController();

const createPostSchema = z.object({
  title: z.string().min(1).max(255),
  summary: z.string().min(1).max(500),
  body: z.string().min(1),
  categoryId: z.string().uuid(),
  accessLevel: z.enum(['basic', 'standard', 'premium']),
  coverImage: z.string().url().optional(),
  published: z.boolean().optional(),
  featured: z.boolean().optional(),
});

const updateCommentSchema = z.object({
  status: z.enum(['approved', 'rejected']),
});

router.use(authenticate, requireAdmin);

router.get('/users', adminController.listUsers);
router.put('/users/:id/suspend', adminController.suspendUser);
router.get('/posts', adminController.listPosts);
router.post('/posts', validate(createPostSchema), adminController.createPost);
router.get('/comments/pending', adminController.listPendingComments);
router.put('/comments/:id', validate(updateCommentSchema), adminController.updateCommentStatus);
router.get('/subscriptions', adminController.listSubscriptions);

export { router as adminRoutes };
