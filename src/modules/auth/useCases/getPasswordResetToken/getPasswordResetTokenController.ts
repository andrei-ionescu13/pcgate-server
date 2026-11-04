import { Request, Response } from 'express';
import { BaseController } from '../../../../baseController';
import { GetPasswordResetTokenUseCase } from './getPasswordResetTokenUseCase';
import { zodRequestValidationError } from '../../../../zodErrors';
import * as z from 'zod';

const schema = z.object({
  email: z.email(),
});

export type GetPasswordResetTokenRequestDto = z.infer<typeof schema>;

export class GetPasswordResetTokenController extends BaseController {
  constructor(private useCase: GetPasswordResetTokenUseCase) {
    super();
    this.useCase = useCase;
  }

  executeImpl = async (req: Request, res: Response) => {
    const validation = schema.safeParse({
      email: req.body.email,
    });

    if (validation.error) {
      return this.forbidden(res, zodRequestValidationError(validation.error).message);
    }

    const dto = validation.data;

    try {
      const result = await this.useCase.execute(dto);

      if (result.isErr()) {
        const error = result.error;

        switch (error.constructor) {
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
