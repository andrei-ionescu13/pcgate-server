import { Request, Response } from 'express';
import { BaseController } from '../../../../baseController';
import { ResetPasswordRequestDto } from './resetPasswordRequestDto';
import { ResetPasswordUseCase, ResetPasswordErrors } from './resetPasswordUseCase';
import { zodRequestValidationError } from '../../../../zodErrors';
import * as z from 'zod';

export class ResetPasswordController extends BaseController {
  constructor(private useCase: ResetPasswordUseCase) {
    super();
    this.useCase = useCase;
  }

  executeImpl = async (req: Request, res: Response) => {
    const body = req.body;
    const schema = z.object({
      userId: z.string(),
      password: z.string(),
      token: z.string(),
    });

    const validation = schema.safeParse({
      userId: body.userId,
      token: body.token,
      password: body.password,
    });

    if (validation.error) {
      return this.forbidden(res, zodRequestValidationError(validation.error).message);
    }

    const dto: ResetPasswordRequestDto = validation.data;

    try {
      const result = await this.useCase.execute(dto);

      if (result.isErr()) {
        const error = result.error;

        switch (error.constructor) {
          case ResetPasswordErrors.InvalidTokenError:
            return this.forbidden(res, error.message);

          default:
            return this.fail(res, error);
        }
      }

      return this.ok(res);
    } catch (error) {
      console.trace(error);
      return this.fail(res, error);
    }
  };
}
