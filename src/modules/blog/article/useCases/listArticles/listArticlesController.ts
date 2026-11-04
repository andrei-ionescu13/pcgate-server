import { Request, Response } from 'express';
import { ListArticlesUseCase } from './listArticlesUseCase';
import { BaseController } from '../../../../../baseController';

export class ListArticlesController extends BaseController {
  constructor(private useCase: ListArticlesUseCase) {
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

      const articles = result.value;
      return this.ok(res, articles);
    } catch (error) {
      console.trace(error);
      return this.fail(res, error);
    }
  };
}
