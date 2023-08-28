import { Request, Response } from 'express';
import { BaseController } from '../../../BaseController';
import { DecodedRequest } from '../../../DecodedRequest';
import { ListProductReviewsRequestDto } from './ListProductReviewsRequestDto';
import { ListProductReviewsUseCase } from './ListProductReviewsUseCase';

export class ListProductReviewsController extends BaseController {
  constructor(private useCase: ListProductReviewsUseCase) {
    super();
    this.useCase = useCase;
  }

  executeImpl = async (req: DecodedRequest, res: Response) => {
    const dto: ListProductReviewsRequestDto = {
      productSlug: req.params.slug,
      userId: req.user as string,
    };

    try {
      const result = await this.useCase.execute(dto);

      if (result.isLeft()) {
        const error = result.value.getErrorValue();

        switch (error.constructor) {
          default:
            return this.fail(res, error);
        }
      }

      const reviews = result.value.getValue();
      return this.ok(res, reviews);
    } catch (error) {
      console.log(error);
      return this.fail(res, error);
    }
  };
}
