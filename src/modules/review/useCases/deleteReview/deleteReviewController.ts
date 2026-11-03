import { Response } from 'express';
import { DeleteReviewRequestDto } from './deleteReviewRequestDto';
import { DeleteReviewErrors, DeleteReviewUseCase } from './deleteReviewUseCase';
import { UseCaseErrors } from '../../../../useCaseErrors';
import { BaseController } from '../../../../baseController';
import { DecodedRequest } from '../../../../decodedRequest';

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
