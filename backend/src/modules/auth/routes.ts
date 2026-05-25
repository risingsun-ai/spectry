import { Router } from 'express';
import { validate } from '../../middleware/validate';
import {
  registerSchema,
  loginSchema,
  passwordResetRequestSchema,
  passwordResetConfirmSchema,
} from './validators';
import { AuthController } from './controller';

const router = Router();
const authController = new AuthController();

router.post('/register', validate(registerSchema), authController.register);
router.post('/login', validate(loginSchema), authController.login);
router.post(
  '/password-reset',
  validate(passwordResetRequestSchema),
  authController.requestPasswordReset,
);
router.post(
  '/password-reset/confirm',
  validate(passwordResetConfirmSchema),
  authController.confirmPasswordReset,
);

export { router as authRoutes };
