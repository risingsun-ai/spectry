import { Router } from 'express';
import { CategoriesController } from './controller';

const router = Router();
const categoriesController = new CategoriesController();

router.get('/', categoriesController.listCategories);

export { router as categoriesRoutes };
