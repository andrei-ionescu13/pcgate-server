import { Response } from 'express';
import { BaseController } from '../../../../baseController';
import { DecodedRequest } from '../../../../decodedRequest';
import { UseCaseErrors } from '../../../../useCaseErrors';
import { zodRequestValidationError } from '../../../../zodErrors';
import * as z from 'zod';
import { SearchUserReviewsRequestDto } from './searchUserReviewsRequestDto';
import { SearchUserReviewsUseCase } from './searchUserReviewsUseCase';

export class SearchUserReviewsController extends BaseController {
  constructor(private useCase: SearchUserReviewsUseCase) {
    super();
    this.useCase = useCase;
  }

  executeImpl = async (req: DecodedRequest, res: Response) => {
    const query = req.query;
    const schema = z.object({
      userId: z.uuidv7(),
      keyword: z.string().optional(),
      page: z.coerce.number().optional(),
      limit: z.coerce.number().optional(),
    });

    const validation = schema.safeParse({
      keyword: query.keyword,
      limit: query.limit,
      page: query.page,
      userId: req.user,
    });

    if (validation.error) {
      console.trace(validation.error);
      return this.forbidden(res, zodRequestValidationError(validation.error).message);
    }

    const dto: SearchUserReviewsRequestDto = validation.data;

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

      const value = result.value;
      return this.ok(res, value);
    } catch (error) {
      console.trace(error);
      return this.fail(res, error);
    }
  };
}
