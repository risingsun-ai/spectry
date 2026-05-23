import { Request, Response } from 'express';
import { listCategories } from './service';

export class CategoriesController {
  async listCategories(_req: Request, res: Response): Promise<void> {
    const result = await listCategories();
    res.json(result);
  }
}
