import { Request, Response } from 'express';
import { listPublishedPosts, getPostBySlug } from './service';

export class PostsController {
  async listPosts(req: Request, res: Response): Promise<void> {
    const { categoryId, page, limit, accessLevel } = req.query as Record<string, string>;
    const userTier = req.user?.subscriptionTier;

    const result = await listPublishedPosts({
      categoryId,
      page: parseInt(page || '1', 10),
      limit: parseInt(limit || '10', 10),
      accessLevel,
      userTier,
    });

    res.json(result);
  }

  async getPost(req: Request, res: Response): Promise<void> {
    const slug = req.params.slug as string;
    const userTier = req.user?.subscriptionTier;

    const post = await getPostBySlug(slug, userTier);
    res.json(post);
  }
}
