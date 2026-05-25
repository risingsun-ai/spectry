import { Router } from 'express';
import { authenticate } from '../../middleware/auth';
import { validate } from '../../middleware/validate';
import { createSubscriptionSchema } from './validators';
import { SubscriptionController } from './controller';
import { handleWebhook } from './webhook';

const router = Router();
const subscriptionController = new SubscriptionController();

router.get('/', subscriptionController.listTiers);
router.post(
  '/',
  authenticate,
  validate(createSubscriptionSchema),
  subscriptionController.createSubscription,
);
router.post('/manage', authenticate, subscriptionController.manageSubscription);
router.post('/webhooks/stripe', handleWebhook);

export { router as subscriptionRoutes };
