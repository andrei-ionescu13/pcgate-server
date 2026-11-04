import { Response } from 'express';
import { BaseController } from '../../../../baseController';
import { DecodedRequest } from '../../../../decodedRequest';
import { GetUserUseCase } from './getUserUseCase';
import { UseCaseErrors } from '../../../../useCaseErrors';
import * as z from 'zod';
import { zodRequestValidationError } from '../../../../zodErrors';

const schema = z.object({
  userId: z.string(),
});

export type GetUserRequestDto = z.infer<typeof schema>;

export class GetUserController extends BaseController {
  constructor(private useCase: GetUserUseCase) {
    super();
    this.useCase = useCase;
  }

  executeImpl = async (req: DecodedRequest, res: Response) => {
    const validation = schema.safeParse({
      userId: req.user,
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
          case UseCaseErrors.NotFound:
            return this.notFound(res, error.message);

          default:
            return this.fail(res, error);
        }
      }

      const user = result.value;
      return this.ok(res, user);
    } catch (error) {
      console.trace(error);
      return this.fail(res, error);
    }
  };
}
