import { Request, Response } from 'express';
import { BaseController } from '../../../BaseController';
import { SearchProductsRequestDto } from './SearchProductsRequestDto';
import { SearchProductsUseCase } from './SearchProductsUseCase';

export class SearchProductsController extends BaseController {
  constructor(private useCase: SearchProductsUseCase) {
    super();
    this.useCase = useCase;
  }

  executeImpl = async (req: Request, res: Response) => {
    const body = req.body;
    const dto: SearchProductsRequestDto = {
      genres: body?.genres ? body.split(',') : [],
      keyword: body?.keyword,
      limit: body?.limit && Number.parseInt(body.limit),
      os: body?.os ? body.os.split(',') : [],
      page: body?.page && Number.parseInt(body.page),
      platforms: body?.platforms ? body.platforms.split(',') : [],
      price_max: body?.price_max,
      price_min: body?.price_min,
      sortBy: body?.sortBy,
    };

    try {
      const result = await this.useCase.execute(dto);

      if (result.isLeft()) {
        const error = result.value.getErrorValue();

        switch (error.constructor) {
          default:
            return this.fail(res, error);
        }
      }

      const products = result.value.getValue();

      return this.ok(res, products);
    } catch (error) {
      console.log(error);
      return this.fail(res, error);
    }
  };
}
