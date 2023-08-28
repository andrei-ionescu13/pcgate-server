import { Request, Response } from 'express';
import { BaseController } from '../../../BaseController';
import { ListPinnedArticlesUseCase } from './ListPinnedArticlesUseCase';

export class ListPinnedArticlesController extends BaseController {
  constructor(private useCase: ListPinnedArticlesUseCase) {
    super();
    this.useCase = useCase;
  }

  executeImpl = async (req: Request, res: Response) => {
    try {
      const result = await this.useCase.execute();

      if (result.isLeft()) {
        const error = result.value;

        switch (error.constructor) {
          default:
            return this.fail(res, error.getErrorValue().message);
        }
      } else {
        const articles = result.value.getValue();
        return this.ok(res, {
          articles,
        });
      }
    } catch (err) {
      return this.fail(res, err);
    }
  };
}
