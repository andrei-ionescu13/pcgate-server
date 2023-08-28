import { Request, Response } from 'express';
import { BaseController } from '../../../BaseController';
import { DecodedRequest } from '../../../DecodedRequest';
import { SearchUserReviewsRequestDto } from './SearchUserReviewsRequestDto';
import { SearchUserReviewsErrors, SearchUserReviewsUseCase } from './SearchUserReviewsUseCase';

export class SearchUserReviewsController extends BaseController {
  constructor(private useCase: SearchUserReviewsUseCase) {
    super();
    this.useCase = useCase;
  }

  executeImpl = async (req: DecodedRequest, res: Response) => {
    const query = req.query;
    const dto: SearchUserReviewsRequestDto = {
      keyword: query.keyword as string,
      limit: query?.limit ? Number.parseInt(query.limit as string) : undefined,
      page: query?.page ? Number.parseInt(query.page as string) : undefined,
      userId: req.user,
    };

    try {
      const result = await this.useCase.execute(dto);

      if (result.isLeft()) {
        const error = result.value;

        switch (error.constructor) {
          case SearchUserReviewsErrors.NotFoundError:
            return this.notFound(res, error.getErrorValue().message);

          default:
            return this.fail(res, error);
        }
      }
      const value = result.value.getValue();
      console.log(value);
      return this.ok(res, value);
    } catch (error) {
      console.log(error);
      return this.fail(res, error);
    }
  };
}
