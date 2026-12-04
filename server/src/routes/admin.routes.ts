import { Router } from 'express';
import { requireAuth } from '../middlewares/auth.js';
import { uploadLimiter } from '../middlewares/rateLimit.js';
import { uploadProductImages } from '../middlewares/upload.js';
import * as uploadController from '../controllers/upload.controller.js';
import * as statsController from '../controllers/stats.controller.js';
import { adminProductRouter } from './product.routes.js';
import { adminCategoryRouter } from './category.routes.js';
import { adminSettingsRouter } from './settings.routes.js';

const router = Router();

router.use(requireAuth);

router.get('/stats', statsController.stats);
router.use('/products', adminProductRouter);
router.use('/categories', adminCategoryRouter);
router.use('/settings', adminSettingsRouter);
router.post('/uploads', uploadLimiter, uploadProductImages, uploadController.uploadImages);

export default router;
