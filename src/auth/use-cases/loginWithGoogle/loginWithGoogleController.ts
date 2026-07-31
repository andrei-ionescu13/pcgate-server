import { Request, Response } from 'express';
import { BaseController } from '../../../BaseController';
import { LoginWithGoogleRequestDto } from './loginWithGoogleRequestDto';
import { LoginWithGoogleUseCase } from './loginWithGoogleUseCase';

const isProd = process.env.RAILWAY_ENVIRONMENT_NAME === 'production';

export class LoginWithGoogleController extends BaseController {
  constructor(private useCase: LoginWithGoogleUseCase) {
    super();
    this.useCase = useCase;
  }

  executeImpl = async (req: Request, res: Response) => {
    const dto: LoginWithGoogleRequestDto = {
      code: req.body.code,
    };
    try {
      const result = await this.useCase.execute(dto);

      if (result.isLeft()) {
        const error = result.value;

        switch (error.constructor) {
          default:
            return this.fail(res, error);
        }
      }

      const { accessToken, refreshToken } = result.value.getValue();

      res.cookie('accessToken', accessToken, {
        maxAge: 15 * 60 * 1000,
        httpOnly: true,
        secure: isProd,
        sameSite: isProd ? 'lax' : 'none',
        ...(isProd && { domain: 'everally.pro' }),
      });
      res.cookie('refreshToken', refreshToken, {
        maxAge: 7 * 24 * 60 * 1 * 1000,
        httpOnly: true,
        secure: isProd,
        sameSite: isProd ? 'lax' : 'none',
        ...(isProd && { domain: 'everally.pro' }),
      });

      return this.ok(res, { accessToken, refreshToken });
    } catch (error) {
      console.log(error);
      return this.fail(res, error);
    }
  };
}
