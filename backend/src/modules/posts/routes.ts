import { Router } from 'express';
import { optionalAuth } from '../../middleware/auth';
import { PostsController } from './controller';

const router = Router();
const postsController = new PostsController();

router.get('/', optionalAuth, postsController.listPosts);
router.get('/:slug', optionalAuth, postsController.getPost);

export { router as postsRoutes };
