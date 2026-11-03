import { Request, Response } from 'express';
import { BaseController } from '../../../../baseController';
import { toArray } from '../../../../utils/toArray';
import { SearchProductsRequestDto } from './SearchProductsRequestDto';
import { SearchProductsUseCase } from './SearchProductsUseCase';
import { zodRequestValidationError } from '../../../../zodErrors';
import * as z from 'zod';

export class SearchProductsController extends BaseController {
  constructor(private useCase: SearchProductsUseCase) {
    super();
    this.useCase = useCase;
  }

  executeImpl = async (req: Request, res: Response) => {
    const query = req.query;
    const schema = z.object({
      genres: z.preprocess(toArray, z.array(z.string()).optional()),
      keyword: z.string().optional(),
      limit: z.coerce.number().optional(),
      os: z.preprocess(toArray, z.array(z.string()).optional()),
      page: z.coerce.number().optional(),
      platforms: z.preprocess(toArray, z.array(z.string()).optional()),
      features: z.preprocess(toArray, z.array(z.string()).optional()),
      developers: z.preprocess(toArray, z.array(z.string()).optional()),
      price_max: z.coerce.number().optional(),
      price_min: z.coerce.number().optional(),
      sortBy: z.string().optional(),
      publishers: z.preprocess(toArray, z.array(z.string()).optional()),
      currency: z.string().length(3).optional(),
    });

    const validation = schema.safeParse({
      genres: query.genres,
      keyword: query.keyword,
      limit: query.limit,
      os: query.os,
      page: query.page,
      platforms: query.platforms,
      features: query.features,
      developers: query.developers,
      price_max: query.price_max,
      price_min: query.price_min,
      sortBy: query.sortBy,
      publishers: query.publishers,
      currency: req.cookies.currency,
    });

    if (validation.error) {
      return this.forbidden(res, zodRequestValidationError(validation.error).message);
    }

    const dto: SearchProductsRequestDto = validation.data;

    try {
      const result = await this.useCase.execute(dto);

      if (result.isErr()) {
        const error = result.error;

        switch (error.constructor) {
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
