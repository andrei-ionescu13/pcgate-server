import { Request, Response } from 'express';
import { BaseController } from '../../../../baseController';
import { RegisterErrors, RegisterUseCase } from './registerUseCase';
import { RegisterRequestDto } from './registerRequestDto';
import { zodRequestValidationError } from '../../../../zodErrors';
import * as z from 'zod';

export class RegisterController extends BaseController {
  constructor(private useCase: RegisterUseCase) {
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

    const dto: RegisterRequestDto = validation.data;

    try {
      const result = await this.useCase.execute(dto);

      if (result.isErr()) {
        const error = result.error;

        switch (error.constructor) {
          case RegisterErrors.EmailInUseError:
            return this.forbidden(res, error.message);

          default:
            return this.fail(res, error);
        }
      }

      const id = result.value;
      return this.ok(res, id);
    } catch (error) {
      console.trace(error);
      return this.fail(res, error);
    }
  };
}
