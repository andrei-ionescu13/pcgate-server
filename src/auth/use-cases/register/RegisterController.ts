import { Request, Response } from 'express';
import { BaseController } from '../../../BaseController';
import { RegisterRequestDto } from './RegisterRequestDto';
import { RegisterErrors, RegisterUseCase } from './RegisterUseCase';

export class RegisterController extends BaseController {
  constructor(private useCase: RegisterUseCase) {
    super();
    this.useCase = useCase;
  }

  executeImpl = async (req: Request, res: Response) => {
    const body = req.body;
    const dto: RegisterRequestDto = {
      email: body.email,
      password: body.password,
    };

    try {
      const result = await this.useCase.execute(dto);

      if (result.isLeft()) {
        const error = result.value;

        switch (error.constructor) {
          case RegisterErrors.EmailInUseError:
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
