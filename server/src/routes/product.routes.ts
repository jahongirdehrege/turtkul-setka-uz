import { Router } from 'express';
import * as controller from '../controllers/product.controller.js';
import { validate } from '../middlewares/validate.js';
import { adminProductQuerySchema, productQuerySchema, productSchema } from '../validators/product.validator.js';

const router = Router();

router.get('/', validate({ query: productQuerySchema }), controller.publicList);
router.get('/:slug', controller.publicDetail);

export const adminProductRouter = Router();
adminProductRouter.get('/', validate({ query: adminProductQuerySchema }), controller.adminList);
adminProductRouter.get('/:id', controller.adminDetail);
adminProductRouter.post('/', validate({ body: productSchema }), controller.adminCreate);
adminProductRouter.put('/:id', validate({ body: productSchema }), controller.adminUpdate);
adminProductRouter.delete('/:id', controller.adminDelete);

export default router;
