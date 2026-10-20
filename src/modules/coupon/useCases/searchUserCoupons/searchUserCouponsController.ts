import { Request, Response } from 'express';
import { SearchUsercouponsRequestDto } from './searchUserCouponsRequestDto';
import { BaseController } from '../../../../baseController';
import { DecodedRequest } from '../../../../decodedRequest';
import { SearchUsercouponsUseCase } from './searchUserCouponsUseCase';
import { UseCaseErrors } from '../../../../useCaseErrors';

export class SearchUsercouponsController extends BaseController {
  constructor(private useCase: SearchUsercouponsUseCase) {
    super();
    this.useCase = useCase;
  }

  executeImpl = async (req: DecodedRequest, res: Response) => {
    const query = req.query;
    const dto: SearchUsercouponsRequestDto = {
      keyword: query.keyword as string,
      limit: query?.limit ? Number.parseInt(query.limit as string) : undefined,
      page: query?.page ? Number.parseInt(query.page as string) : undefined,
      userId: req.user,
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
