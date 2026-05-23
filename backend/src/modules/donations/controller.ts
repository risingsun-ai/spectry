import { Request, Response } from 'express';
import { createDonation, listDonations } from './service';

export class DonationsController {
  async createDonation(req: Request, res: Response): Promise<void> {
    const donation = await createDonation(req.body);
    res.status(201).json(donation);
  }

  async listDonations(req: Request, res: Response): Promise<void> {
    const { page = '1', limit = '20' } = req.query as Record<string, string>;
    const result = await listDonations(parseInt(page, 10), parseInt(limit, 10));
    res.json(result);
  }
}
