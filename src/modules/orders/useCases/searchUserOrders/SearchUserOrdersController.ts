import { Response } from 'express';
import { UseCaseErrors } from '../../../../useCaseErrors';
import { BaseController } from '../../../../baseController';
import { DecodedRequest } from '../../../../decodedRequest';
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
      console.log(error);
      return this.fail(res, error);
    }
  };
}
