import { Request, Response } from 'express';
import { listActiveAds } from './service';

export class AdsController {
  async listAds(req: Request, res: Response): Promise<void> {
    const { placement } = req.query as Record<string, string>;
    const userTier = req.user?.subscriptionTier;

    const result = await listActiveAds(placement, userTier);
    res.json(result);
  }
}
