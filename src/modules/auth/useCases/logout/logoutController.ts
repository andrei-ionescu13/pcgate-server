import { Request, Response } from 'express';
import { LogoutUseCase } from './logoutUseCase';
import { BaseController } from '../../../../baseController';

const isProd = process.env.RAILWAY_ENVIRONMENT_NAME === 'production';

export class LogoutController extends BaseController {
  constructor(private useCase: LogoutUseCase) {
    super();
    this.useCase = useCase;
  }

  executeImpl = async (req: Request, res: Response) => {
    try {
      res.clearCookie('accessToken', {
        httpOnly: true,
        secure: true,
        sameSite: isProd ? 'lax' : 'none',
        ...(isProd && { domain: 'everally.pro' }),
      });
      res.clearCookie('refreshToken', {
        httpOnly: true,
        secure: true,
        sameSite: isProd ? 'lax' : 'none',
        ...(isProd && { domain: 'everally.pro' }),
      });
      this.ok(res);
    } catch (error) {
      console.trace(error);
      return this.fail(res, error);
    }
  };
}
