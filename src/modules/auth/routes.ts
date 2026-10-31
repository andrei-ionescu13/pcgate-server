/* eslint-disable max-lines */
import express, { Request, Response } from 'express';
import { activateUserController } from './useCases/activateUser';
import { getNewAccesTokenController } from './useCases/getNewAccesToken';
import { getPasswordResetTokenController } from './useCases/getPasswordResetToken';
import { loginController } from './useCases/login';
import { loginWithGoogleController } from './useCases/loginWithGoogle';
import { logoutController } from './useCases/logout';
import { registerController } from './useCases/register';
import { resetPasswordController } from './useCases/resetPassword';
import { withToken } from '../../middleware/with-token';

export const authRoutes = express.Router();

authRoutes.post('/login', (req: Request, res: Response) => loginController.execute(req, res));

authRoutes.post('/google', (req: Request, res: Response) =>
  loginWithGoogleController.execute(req, res),
);

authRoutes.post('/register', (req: Request, res: Response) => registerController.execute(req, res));

authRoutes.get('/access-token', (req: Request, res: Response) =>
  getNewAccesTokenController.execute(req, res),
);

authRoutes.get('/activate', (req: Request, res: Response) =>
  activateUserController.execute(req, res),
);

authRoutes.post('/logout', (req: Request, res: Response) => logoutController.execute(req, res));

authRoutes.post('/password-reset-token', (req: Request, res: Response) =>
  getPasswordResetTokenController.execute(req, res),
);

authRoutes.put('/password-reset', (req: Request, res: Response) =>
  resetPasswordController.execute(req, res),
);
