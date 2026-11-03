import { Request, Response } from 'express';
import { BaseController } from '../../../../baseController';
import { DecodedRequest } from '../../../../decodedRequest';
import { UseCaseErrors } from '../../../../useCaseErrors';
import { SearchUserLibraryRequestDto } from './searchUserLibraryRequestDto';
import { SearchUserLibraryUseCase } from './searchUserLibraryUseCase';
import * as z from 'zod';
import { zodRequestValidationError } from '../../../../zodErrors';

export class SearchUserLibraryController extends BaseController {
  constructor(private useCase: SearchUserLibraryUseCase) {
    super();
    this.useCase = useCase;
  }

  executeImpl = async (req: DecodedRequest, res: Response) => {
    const query = req.query;
    const schema = z.object({
      keyword: z.string().optional(),
      page: z.coerce.number().optional(),
      sortBy: z.string().optional(),
      userId: z.uuidv7(),
    });

    const validation = schema.safeParse({
      keyword: query.keyword,
      page: query.page,
      sortBy: query.sortBy,
      userId: req.user,
    });

    if (validation.error) {
      return this.forbidden(res, zodRequestValidationError(validation.error).message);
    }

    const dto: SearchUserLibraryRequestDto = validation.data;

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
      console.trace(error);
      return this.fail(res, error);
    }
  };
}
