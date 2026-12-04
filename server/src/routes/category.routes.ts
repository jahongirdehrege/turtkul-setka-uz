import { Router } from 'express';
import * as controller from '../controllers/category.controller.js';
import { validate } from '../middlewares/validate.js';
import { categorySchema } from '../validators/category.validator.js';

const router = Router();

router.get('/', controller.publicList);
router.get('/:slug', controller.publicDetail);

// Admin endpoints mounted under /api/admin/categories
export const adminCategoryRouter = Router();
adminCategoryRouter.get('/', controller.adminList);
adminCategoryRouter.post('/', validate({ body: categorySchema }), controller.adminCreate);
adminCategoryRouter.put('/:id', validate({ body: categorySchema }), controller.adminUpdate);
adminCategoryRouter.delete('/:id', controller.adminDelete);

export default router;
