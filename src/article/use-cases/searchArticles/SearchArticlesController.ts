import { Request, Response } from 'express';
import { ParamsDictionary } from 'express-serve-static-core';
import { ParsedQs } from 'qs';
import { BaseController } from '../../../BaseController';
import { SearchArticlesRequestDto } from './SearchArticlesRequestDto';
import { SearchArticlesUseCase } from './SearchArticlesUseCase';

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
      limit: query.limit ? Number.parseInt(query.limit as string) : undefined,
      page: query.page ? Number.parseInt(query.page as string) : undefined,
    };

    try {
      const result = await this.useCase.execute(dto);

      if (result.isLeft()) {
        const error = result.value;

        switch (error.constructor) {
          default:
            return this.fail(res, error.getErrorValue().message);
        }
      } else {
        const { articles, count } = result.value.getValue();
        return this.ok(res, {
          articles,
          count,
        });
      }
    } catch (err) {
      return this.fail(res, err);
    }
  };
}
