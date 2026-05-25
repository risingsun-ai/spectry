import { Request, Response } from 'express';
import {
  listUsers,
  suspendUser,
  listAllPosts,
  createPost,
  listPendingComments,
  updateCommentStatus,
  listSubscriptions,
} from './service';

export class AdminController {
  async listUsers(req: Request, res: Response): Promise<void> {
    const {
      page = '1',
      limit = '20',
      search,
      role,
      subscriptionTier,
    } = req.query as Record<string, string>;

    const result = await listUsers({
      page: parseInt(page, 10),
      limit: parseInt(limit, 10),
      search,
      role,
      subscriptionTier,
    });

    res.json(result);
  }

  async suspendUser(req: Request, res: Response): Promise<void> {
    const id = req.params.id as string;
    const result = await suspendUser(id);
    res.json(result);
  }

  async listPosts(req: Request, res: Response): Promise<void> {
    const { page = '1', limit = '20' } = req.query as Record<string, string>;

    const result = await listAllPosts({
      page: parseInt(page, 10),
      limit: parseInt(limit, 10),
    });

    res.json(result);
  }

  async createPost(req: Request, res: Response): Promise<void> {
    const authorId = req.user!.sub;
    const result = await createPost({ ...req.body, authorId });
    res.status(201).json(result);
  }

  async listPendingComments(_req: Request, res: Response): Promise<void> {
    const comments = await listPendingComments();
    res.json({ comments });
  }

  async updateCommentStatus(req: Request, res: Response): Promise<void> {
    const id = req.params.id as string;
    const { status } = req.body;
    const result = await updateCommentStatus(id, status);
    res.json(result);
  }

  async listSubscriptions(req: Request, res: Response): Promise<void> {
    const { page = '1', limit = '20' } = req.query as Record<string, string>;

    const result = await listSubscriptions({
      page: parseInt(page, 10),
      limit: parseInt(limit, 10),
    });

    res.json(result);
  }
}
