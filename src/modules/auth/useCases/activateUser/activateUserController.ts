import { Request, Response } from 'express';
import { ActivateUserRequestDto } from './activateUserRequestDto';
import { ActivateUserUseCase } from './activateUserUseCase';
import { BaseController } from '../../../../baseController';
import { CLIENT_URL } from '../../../../constants';
import * as z from 'zod';
import { zodRequestValidationError } from '../../../../zodErrors';

export class ActivateUserController extends BaseController {
  constructor(private useCase: ActivateUserUseCase) {
    super();
    this.useCase = useCase;
  }

  executeImpl = async (req: Request, res: Response) => {
    const query = req.query;
    console.log(req.query);
    const schema = z.object({
      token: z.string(),
      userId: z.uuidv7(),
    });

    const validation = schema.safeParse({
      token: query.token as string,
      userId: query.userId as string,
    });

    if (validation.error) {
      return this.forbidden(res, zodRequestValidationError(validation.error).message);
    }

    const dto: ActivateUserRequestDto = validation.data;

    try {
      const result = await this.useCase.execute(dto);

      if (result.isErr()) {
        const error = result.error;

        switch (error.constructor) {
          default:
            return this.fail(res, error);
        }
      }

      res.redirect(`${CLIENT_URL}/login`);
    } catch (error) {
      console.log(error);
      return this.fail(res, error);
    }
  };
}
