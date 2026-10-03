import { Request, Response } from 'express';
import { BaseController } from '../../../../BaseController';
import { ResetPasswordRequestDto } from './resetPasswordRequestDto';
import { ResetPasswordUseCase, ResetPasswordErrors } from './resetPasswordUseCase';

export class ResetPasswordController extends BaseController {
  constructor(private useCase: ResetPasswordUseCase) {
    super();
    this.useCase = useCase;
  }

  executeImpl = async (req: Request, res: Response) => {
    const body = req.body;
    const dto: ResetPasswordRequestDto = {
      userId: body.userId,
      token: body.token,
      password: body.password,
    };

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
      console.log(error);
      return this.fail(res, error);
    }
  };
}
