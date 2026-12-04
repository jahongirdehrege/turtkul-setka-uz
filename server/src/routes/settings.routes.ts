import { Router } from 'express';
import * as controller from '../controllers/settings.controller.js';
import { validate } from '../middlewares/validate.js';
import { settingsSchema } from '../validators/settings.validator.js';

const router = Router();
router.get('/', controller.publicGet);

export const adminSettingsRouter = Router();
adminSettingsRouter.get('/', controller.adminGet);
adminSettingsRouter.put('/', validate({ body: settingsSchema }), controller.adminUpdate);

export default router;
