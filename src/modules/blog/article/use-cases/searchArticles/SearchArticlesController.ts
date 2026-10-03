import { Request, Response } from 'express';
import { SearchArticlesRequestDto } from './SearchArticlesRequestDto';
import { SearchArticlesUseCase } from './SearchArticlesUseCase';
import { BaseController } from '../../../../../BaseController';

export class SearchArticlesController extends BaseController {
  constructor(private useCase: SearchArticlesUseCase) {
    super();
    this.useCase = useCase;
  }

  executeImpl = async (req: Request, res: Response) => {
    const query = req.query;

    const dto: SearchArticlesRequestDto = {
      category: query.category as string,
      keyword: query.keyword as string,
      tag: query.tag as string,
      limit: query.limit ? Number.parseInt(query.limit as string) : undefined,
      page: query.page ? Number.parseInt(query.page as string) : undefined,
    };

    try {
      const result = await this.useCase.execute(dto);

      if (result.isErr()) {
        const error = result.error;

        switch (error.constructor) {
          default:
            return this.fail(res, error.message);
        }
      } else {
        const value = result.value;
        return this.ok(res, value);
      }
    } catch (err) {
      return this.fail(res, err);
    }
  };
}
