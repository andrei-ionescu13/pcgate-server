//@ts-nocheck
import { Router } from 'express';
import {
  requestAccessToken,
  register,
  login,
  me,
  requestPasswordReset,
  passwordReset,
  activate,
  logout,
} from '../controllers/auth';
import { validate } from '../middleware/validate';
import { verifyToken } from '../middleware/verify-token';
import {
  loginSchema,
  registerSchema,
  requestPasswordResetSchema,
  passwordResetSchema,
} from '../validation/auth';
const route = Router();

route.post('/register', validate(registerSchema), register);
route.post('/login', validate(loginSchema), login);
route.get('/access-token', requestAccessToken);
route.get('/me', verifyToken, me);
route.post('/password-recovery', validate(requestPasswordResetSchema), requestPasswordReset);
route.post('/password-reset', validate(passwordResetSchema), passwordReset);
route.get('/activate', activate);
route.get('/logout', logout);

export default route;
