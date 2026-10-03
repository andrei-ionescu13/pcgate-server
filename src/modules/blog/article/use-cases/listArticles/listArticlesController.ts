import { Request, Response } from 'express';
import { ListArticlesRequestDto } from './listArticlesRequestDto';
import { ListArticlesUseCase } from './listArticlesUseCase';
import { BaseController } from '../../../../../BaseController';

export class ListArticlesController extends BaseController {
  constructor(private useCase: ListArticlesUseCase) {
    super();
    this.useCase = useCase;
  }

  executeImpl = async (req: Request, res: Response) => {
    const dto: ListArticlesRequestDto = {};

    try {
      const result = await this.useCase.execute(dto);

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
      console.log(error);
      return this.fail(res, error);
    }
  };
}
