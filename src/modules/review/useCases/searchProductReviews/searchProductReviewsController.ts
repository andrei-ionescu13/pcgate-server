import { Request, Response } from 'express';
import { SearchProductReviewsUseCase } from './searchProductReviewsUseCase';
import * as z from 'zod';
import { BaseController } from '../../../../baseController';
import { zodRequestValidationError } from '../../../../zodErrors';

const schema = z.object({
  page: z.coerce.number().optional(),
  limit: z.coerce.number().optional(),
  productId: z.uuidv7(),
});

export type SearchProductReviewsRequestDto = z.infer<typeof schema>;

export class SearchProductReviewsController extends BaseController {
  constructor(private useCase: SearchProductReviewsUseCase) {
    super();
    this.useCase = useCase;
  }

  executeImpl = async (req: Request, res: Response) => {
    const validation = schema.safeParse({
      page: req.query.page,
      limit: req.query.limit,
      productId: req.params.productId,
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

      const value = result.value;
      return this.ok(res, value);
    } catch (error) {
      console.trace(error);
      return this.fail(res, error);
    }
  };
}
