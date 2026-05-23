import { Request, Response } from 'express';
import { listApprovedComments, createComment } from './service';

export class CommentsController {
  async listComments(req: Request, res: Response): Promise<void> {
    const { postId, page = '1', limit = '20' } = req.query as Record<string, string>;

    const result = await listApprovedComments(postId, parseInt(page, 10), parseInt(limit, 10));
    res.json(result);
  }

  async createComment(req: Request, res: Response): Promise<void> {
    const { postId, body } = req.body;
    const userId = req.user!.sub;

    const comment = await createComment(userId, postId, body);
    res.status(201).json(comment);
  }
}
