import { Request, Response } from 'express';
import { BaseController } from '../../../BaseController';
import { LoginRequestDto } from './LoginRequestDto';
import { LoginUseCase } from './LoginUseCase';

const isProd = process.env.NODE_ENV === 'production';

export class LoginController extends BaseController {
  constructor(private useCase: LoginUseCase) {
    super();
    this.useCase = useCase;
  }

  executeImpl = async (req: Request, res: Response) => {
    const body = req.body;
    const dto: LoginRequestDto = {
      email: body.email,
      password: body.password,
    };

    try {
      const result = await this.useCase.execute(dto);

      if (result.isLeft()) {
        const error = result.value.getErrorValue();

        switch (error.constructor) {
          default:
            return this.fail(res, error);
        }
      }

      const { accessToken, refreshToken } = result.value.getValue();
      console.log(process.env.NODE_ENV);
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
