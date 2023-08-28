import { Request, Response } from 'express';
import { BaseController } from '../../../BaseController';
import { DecodedRequest } from '../../../DecodedRequest';
import { SearchUserLibraryRequestDto } from './SearchUserLibraryRequestDto';
import {
  SearchUserLibraryUseCase,
  SearchUserLibraryUseCaseErrors,
} from './SearchUserLibraryUseCase';

export class SearchUserLibraryController extends BaseController {
  constructor(private useCase: SearchUserLibraryUseCase) {
    super();
    this.useCase = useCase;
  }

  executeImpl = async (req: DecodedRequest, res: Response) => {
    const query = req.query;
    const dto: SearchUserLibraryRequestDto = {
      keyword: query?.keyword as string,
      page: query?.page ? Number.parseInt(query.page as string) : undefined,
      sortBy: query?.sortBy as string,
      userId: req.user,
    };

    try {
      const result = await this.useCase.execute(dto);

      if (result.isLeft()) {
        const error = result.value;

        switch (error.constructor) {
          case SearchUserLibraryUseCaseErrors.UserNotFound:
            return this.notFound(res, error.getValue().message);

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
