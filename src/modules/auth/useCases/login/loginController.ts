import { Request, Response } from 'express';
import { BaseController } from '../../../../baseController';
import { LoginRequestDto } from './loginRequestDto';
import { LoginUseCase } from './loginUseCase';
import { zodRequestValidationError } from '../../../../zodErrors';
import * as z from 'zod';

const isProd = process.env.RAILWAY_ENVIRONMENT_NAME === 'production';

export class LoginController extends BaseController {
  constructor(private useCase: LoginUseCase) {
    super();
    this.useCase = useCase;
  }

  executeImpl = async (req: Request, res: Response) => {
    const schema = z.object({
      email: z.email(),
      password: z.string(),
    });

    const validation = schema.safeParse({
      email: req.body.email,
      password: req.body.password,
    });

    if (validation.error) {
      return this.forbidden(res, zodRequestValidationError(validation.error).message);
    }

    const dto: LoginRequestDto = validation.data;

    try {
      const result = await this.useCase.execute(dto);

      if (result.isErr()) {
        const error = result.error;

        switch (error.constructor) {
          default:
            return this.fail(res, error);
        }
      }

      const { accessToken, refreshToken } = result.value;

      res.cookie('accessToken', accessToken, {
        maxAge: 15 * 60 * 1000,
        httpOnly: true,
        secure: true,
        sameSite: isProd ? 'lax' : 'none',
        ...(isProd && { domain: 'everally.pro' }),
      });
      res.cookie('refreshToken', refreshToken, {
        maxAge: 7 * 24 * 60 * 1 * 1000,
        httpOnly: true,
        secure: true,
        sameSite: isProd ? 'lax' : 'none',
        ...(isProd && { domain: 'everally.pro' }),
      });

      return this.ok(res, { accessToken, refreshToken });
    } catch (error) {
      console.trace(error);
      return this.fail(res, error);
    }
  };
}
