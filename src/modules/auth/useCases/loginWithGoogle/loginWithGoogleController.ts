import { Request, Response } from 'express';
import { LoginWithGoogleRequestDto } from './loginWithGoogleRequestDto';
import { LoginWithGoogleUseCase } from './loginWithGoogleUseCase';
import { BaseController } from '../../../../baseController';
import * as z from 'zod';
import { zodRequestValidationError } from '../../../../zodErrors';

const isProd = process.env.RAILWAY_ENVIRONMENT_NAME === 'production';

export class LoginWithGoogleController extends BaseController {
  constructor(private useCase: LoginWithGoogleUseCase) {
    super();
    this.useCase = useCase;
  }

  executeImpl = async (req: Request, res: Response) => {
    const schema = z.object({
      code: z.string(),
    });

    const validation = schema.safeParse({
      code: req.body.code,
    });

    if (validation.error) {
      return this.forbidden(res, zodRequestValidationError(validation.error).message);
    }

    const dto: LoginWithGoogleRequestDto = validation.data;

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
