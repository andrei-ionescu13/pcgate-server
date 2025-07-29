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
    const query = req.query;
    const dto: SearchProductsRequestDto = {
      genres: query?.genres ? (query.genres as string).split(',') : [],
      keyword: query?.keyword as string,
      limit: query?.limit ? Number.parseInt(query.limit as string) : undefined,
      os: query?.os ? (query.os as string).split(',') : [],
      page: query?.page ? Number.parseInt(query.page as string) : undefined,
      platforms: query?.platforms ? (query.platforms as string).split(',') : [],
      features: query?.features ? (query.features as string).split(',') : [],
      developers: query?.developers ? (query.developers as string).split(',') : [],
      price_max: query?.price_max ? Number.parseFloat(query.price_max as string) : undefined,
      price_min: query?.price_min ? Number.parseFloat(query.price_min as string) : undefined,
      sortBy: query?.sortBy as string,
      publishers: query?.publishers ? (query.publishers as string).split(',') : [],
      currency: req.cookies.currency,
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

      const resultValue = result.value.getValue();

      return this.ok(res, resultValue);
    } catch (error) {
      console.log(error);
      return this.fail(res, error);
    }
  };
}
