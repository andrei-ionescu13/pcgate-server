import { Response } from 'express';
import { UseCaseErrors } from '../../../../useCaseErrors';
import { BaseController } from '../../../../baseController';
import { DecodedRequest } from '../../../../decodedRequest';
import { SearchUserOrdersRequestDto } from './SearchUserOrdersRequestDto';
import { SearchUserOrdersUseCase } from './SearchUserOrdersUseCase';
import { zodRequestValidationError } from '../../../../zodErrors';
import * as z from 'zod';

export class SearchUserOrdersController extends BaseController {
  constructor(private useCase: SearchUserOrdersUseCase) {
    super();
    this.useCase = useCase;
  }

  executeImpl = async (req: DecodedRequest, res: Response) => {
    const query = req.query;
    const schema = z.object({
      userId: z.uuidv7(),
      keyword: z.string().optional(),
      page: z.coerce.number().optional(),
    });

    const validation = schema.safeParse({
      userId: req.user,
      keyword: query.keyword,
      page: query.page,
    });

    if (validation.error) {
      return this.forbidden(res, zodRequestValidationError(validation.error).message);
    }

    const dto: SearchUserOrdersRequestDto = validation.data;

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
