import { Request, Response } from 'express';
import { BaseController } from '../../../BaseController';
import { LoginRequestDto } from './LoginRequestDto';
import { LoginUseCase } from './LoginUseCase';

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

      res.cookie('accessToken', accessToken, {
        httpOnly: true,
        secure: true, // ✅ required for cross-site cookies
        sameSite: 'none', // ✅ required for cross-site cookies
        maxAge: 15 * 60 * 1000, // 15 minutes
        path: '/',
      });

      res.cookie('refreshToken', refreshToken, {
        httpOnly: true,
        secure: true,
        sameSite: 'none',
        maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
        path: '/',
      });

      return this.ok(res, { accessToken, refreshToken });
    } catch (error) {
      console.log(error);
      return this.fail(res, error);
    }
  };
}
