import { Request, Response } from 'express';
import { SearchUsercouponsRequestDto } from './searchUserCouponsRequestDto';
import { BaseController } from '../../../../baseController';
import { DecodedRequest } from '../../../../decodedRequest';
import { SearchUsercouponsUseCase } from './searchUserCouponsUseCase';
import { UseCaseErrors } from '../../../../useCaseErrors';
import * as z from 'zod';
import { zodRequestValidationError } from '../../../../zodErrors';

export class SearchUsercouponsController extends BaseController {
  constructor(private useCase: SearchUsercouponsUseCase) {
    super();
    this.useCase = useCase;
  }

  executeImpl = async (req: DecodedRequest, res: Response) => {
    const query = req.query;
    const schema = z.object({
      keyword: z.string().optional(),
      limit: z.number().optional(),
      page: z.number().optional(),
      userId: z.uuidv7(),
    });

    const validation = schema.safeParse({
      keyword: query.keyword,
      limit: query.limit,
      page: query.page,
      userId: req.user,
    });
    console.log(req.user);
    if (validation.error) {
      console.trace(validation.error);
      return this.forbidden(res, zodRequestValidationError(validation.error).message);
    }

    const dto: SearchUsercouponsRequestDto = validation.data;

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
