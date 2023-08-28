import { Request, Response } from 'express';
import { AppError } from '../../../AppError';
import { BaseController } from '../../../BaseController';
import { DecodedRequest } from '../../../DecodedRequest';
import { SearchUserOrdersRequestDto } from './SearchUserOrdersRequestDto';
import { SearchUserOrdersUseCase } from './SearchUserOrdersUseCase';

export class SearchUserOrdersController extends BaseController {
  constructor(private useCase: SearchUserOrdersUseCase) {
    super();
    this.useCase = useCase;
  }

  executeImpl = async (req: DecodedRequest, res: Response) => {
    const query = req.query;
    const dto: SearchUserOrdersRequestDto = {
      userId: req.user,
      keyword: query?.keyword as string,
      page: query?.page ? Number.parseInt(query?.page as string) : undefined,
    };

    try {
      const result = await this.useCase.execute(dto);

      if (result.isLeft()) {
        const error = result.value;

        switch (error.constructor) {
          case AppError.NotFound:
            return this.notFound(res, error.getErrorValue().message);

          default:
            return this.fail(res, error);
        }
      }

      const value = result.value.getValue();

      return this.ok(res, value);
    } catch (error) {
      console.log(error);
      return this.fail(res, error);
    }
  };
}
