import { Router } from 'express';
import { validate } from '../../middleware/validate';
import { createDonationSchema } from './validators';
import { DonationsController } from './controller';

const router = Router();
const donationsController = new DonationsController();

router.post('/', validate(createDonationSchema), donationsController.createDonation);
router.get('/', donationsController.listDonations);

export { router as donationsRoutes };
