import { Request, Response } from 'express';
import { BaseController } from '../../../BaseController';
import { ListArticleCategoriesUseCase } from './ListArticleCategoriesUseCase';

export class ListArticleCategoriesController extends BaseController {
  constructor(private useCase: ListArticleCategoriesUseCase) {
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
        const categories = result.value.getValue();
        return this.ok(res, { categories });
      }
    } catch (err) {
      return this.fail(res, err);
    }
  };
}
