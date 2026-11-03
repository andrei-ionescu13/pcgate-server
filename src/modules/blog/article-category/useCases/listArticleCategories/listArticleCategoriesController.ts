import { Request, Response } from 'express';
import { ListArticleCategoriesUseCase } from './listArticleCategoriesUseCase';
import { BaseController } from '../../../../../baseController';

export class ListArticleCategoriesController extends BaseController {
  constructor(private useCase: ListArticleCategoriesUseCase) {
    super();
    this.useCase = useCase;
  }

  executeImpl = async (req: Request, res: Response) => {
    try {
      const result = await this.useCase.execute();

      if (result.isErr()) {
        const error = result.error;

        switch (error.constructor) {
          default:
            return this.fail(res, error);
        }
      }

      const articleCategories = result.value;
      return this.ok(res, articleCategories);
    } catch (error) {
      console.trace(error);
      return this.fail(res, error);
    }
  };
}
