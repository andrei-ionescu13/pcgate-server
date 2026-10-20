import { Request, Response } from 'express';
import { BaseController } from '../../../../baseController';
import { DecodedRequest } from '../../../../decodedRequest';
import { UseCaseErrors } from '../../../../useCaseErrors';
import { SearchUserLibraryRequestDto } from './searchUserLibraryRequestDto';
import { SearchUserLibraryUseCase } from './searchUserLibraryUseCase';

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
