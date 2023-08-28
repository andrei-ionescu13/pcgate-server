import { Request, Response } from 'express';
import { BaseController } from '../../../BaseController';
import { ResetPasswordRequestDto } from './ResetPasswordRequestDto';
import { ResetPasswordErrors, ResetPasswordUseCase } from './ResetPasswordUseCase';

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

      if (result.isLeft()) {
        const error = result.value;

        switch (error.constructor) {
          case ResetPasswordErrors.InvalidTokenError:
            return this.forbidden(res, error.getErrorValue().message);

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
