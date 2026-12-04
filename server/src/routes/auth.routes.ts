import { Router } from 'express';
import * as controller from '../controllers/auth.controller.js';
import { requireAuth } from '../middlewares/auth.js';
import { loginLimiter } from '../middlewares/rateLimit.js';
import { validate } from '../middlewares/validate.js';
import { changePasswordSchema, loginSchema, updateProfileSchema } from '../validators/auth.validator.js';

const router = Router();

router.post('/login', loginLimiter, validate({ body: loginSchema }), controller.login);
router.post('/logout', controller.logout);
router.get('/session', controller.session);
router.get('/me', requireAuth, controller.me);
router.put('/password', requireAuth, validate({ body: changePasswordSchema }), controller.updatePassword);
router.put('/profile', requireAuth, validate({ body: updateProfileSchema }), controller.updateMyProfile);

export default router;
