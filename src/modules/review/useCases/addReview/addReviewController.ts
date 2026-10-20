import { Response } from 'express';
import { UseCaseErrors } from '../../../../useCaseErrors';
import { BaseController } from '../../../../baseController';
import { DecodedRequest } from '../../../../decodedRequest';
import { AddReviewUseCase, AddReviewErrors } from './addReviewUseCase';
import { AddReviewRequestDto } from './AddReviewRequestDto';

export class AddReviewController extends BaseController {
  constructor(private useCase: AddReviewUseCase) {
    super();
    this.useCase = useCase;
  }

  executeImpl = async (req: DecodedRequest, res: Response) => {
    const body = req.body;
    const dto: AddReviewRequestDto = {
      content: body.content,
      rating: body.rating,
      userId: req.user,
      productId: body.product,
    };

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

      return this.created(res);
    } catch (error) {
      console.log(error);
      return this.fail(res, error);
    }
  };
}
