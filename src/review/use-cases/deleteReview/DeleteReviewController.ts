import { Response } from 'express';
import { BaseController } from '../../../BaseController';
import { DecodedRequest } from '../../../DecodedRequest';
import { DeleteReviewRequestDto } from './DeleteReviewRequestDto';
import { DeleteReviewErrors, DeleteReviewUseCase } from './DeleteReviewUseCase';

export class DeleteReviewController extends BaseController {
  constructor(private useCase: DeleteReviewUseCase) {
    super();
    this.useCase = useCase;
  }

  executeImpl = async (req: DecodedRequest, res: Response) => {
    const dto: DeleteReviewRequestDto = {
      id: req.params.id,
      userId: req.user,
    };

    try {
      const result = await this.useCase.execute(dto);

      if (result.isLeft()) {
        const error = result.value;

        switch (error.constructor) {
          case DeleteReviewErrors.NotFoundError:
            return this.notFound(res, error.getErrorValue().message);
          case DeleteReviewErrors.UserIdMismatched:
            return this.forbidden(res, error.getErrorValue().message);
          default:
            return this.fail(res, error.getErrorValue());
        }
      }

      return this.ok(res);
    } catch (error) {
      console.log(error);
      return this.fail(res, error);
    }
  };
}
