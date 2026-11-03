import { Request, Response } from 'express';
import { ListArticleTagsUseCase } from './listArticleTagsUseCase';
import { BaseController } from '../../../../../baseController';

export class ListArticleTagsController extends BaseController {
  constructor(private useCase: ListArticleTagsUseCase) {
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

      const articleTags = result.value;
      return this.ok(res, articleTags);
    } catch (error) {
      console.trace(error);
      return this.fail(res, error);
    }
  };
}
