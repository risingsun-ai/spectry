import { Router } from 'express';
import { optionalAuth } from '../../middleware/auth';
import { AdsController } from './controller';

const router = Router();
const adsController = new AdsController();

router.get('/', optionalAuth, adsController.listAds);

export { router as adsRoutes };
