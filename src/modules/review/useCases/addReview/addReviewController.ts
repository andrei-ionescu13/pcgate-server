import { Response } from 'express';
import { UseCaseErrors } from '../../../../useCaseErrors';
import { BaseController } from '../../../../baseController';
import { DecodedRequest } from '../../../../decodedRequest';
import { AddReviewUseCase, AddReviewErrors } from './addReviewUseCase';
import { AddReviewRequestDto } from './addReviewRequestDto';
import * as z from 'zod';
import { zodRequestValidationError } from '../../../../zodErrors';

export class AddReviewController extends BaseController {
  constructor(private useCase: AddReviewUseCase) {
    super();
    this.useCase = useCase;
  }

  executeImpl = async (req: DecodedRequest, res: Response) => {
    const body = req.body;
    const schema = z.object({
      content: z.string(),
      rating: z.coerce.number(),
      userId: z.uuidv7(),
      productId: z.uuidv7(),
    });

    const validation = schema.safeParse({
      content: body.content,
      rating: body.rating,
      userId: req.user,
      productId: body.product,
    });

    if (validation.error) {
      return this.forbidden(res, zodRequestValidationError(validation.error).message);
    }

    const dto: AddReviewRequestDto = validation.data;

    try {
      const result = await this.useCase.execute(dto);

      if (result.isErr()) {
        const error = result.error;

        switch (error.constructor) {
          case AddReviewErrors.ReviewExistsError:
            return this.forbidden(res, error.message);

          case UseCaseErrors.NotFound:
            return this.notFound(res, error.message);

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
