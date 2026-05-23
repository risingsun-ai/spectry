import { Router } from 'express';
import { authenticate } from '../../middleware/auth';
import { validate } from '../../middleware/validate';
import { createCommentSchema } from './validators';
import { CommentsController } from './controller';

const router = Router();
const commentsController = new CommentsController();

router.get('/', commentsController.listComments);
router.post('/', authenticate, validate(createCommentSchema), commentsController.createComment);

export { router as commentsRoutes };
