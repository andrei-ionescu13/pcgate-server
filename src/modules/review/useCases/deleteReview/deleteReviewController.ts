import { Response } from 'express';
import { DeleteReviewErrors, DeleteReviewUseCase } from './deleteReviewUseCase';
import { UseCaseErrors } from '../../../../useCaseErrors';
import { BaseController } from '../../../../baseController';
import { DecodedRequest } from '../../../../decodedRequest';
import * as z from 'zod';
import { zodRequestValidationError } from '../../../../zodErrors';

const schema = z.object({
  id: z.uuidv7(),
  userId: z.uuidv7(),
});

export type DeleteReviewRequestDto = z.infer<typeof schema>;

export class DeleteReviewController extends BaseController {
  constructor(private useCase: DeleteReviewUseCase) {
    super();
    this.useCase = useCase;
  }

  executeImpl = async (req: DecodedRequest, res: Response) => {
    const validation = schema.safeParse({
      id: req.params.id,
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
          case DeleteReviewErrors.UserIdMismatched:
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
