import { Request, Response } from 'express';
import { BaseController } from '../../../BaseController';
import { ListArticlesRequestDto } from './listArticlesRequestDto';
import { ListArticlesUseCase } from './listArticlesUseCase';

export class ListArticlesController extends BaseController {
  constructor(private useCase: ListArticlesUseCase) {
    super();
    this.useCase = useCase;
  }

  executeImpl = async (req: Request, res: Response) => {
    const dto: ListArticlesRequestDto = {};

    try {
      const result = await this.useCase.execute(dto);

      if (result.isLeft()) {
        const error = result.value;

        switch (error.constructor) {
          default:
            return this.fail(res, error);
        }
      }

      const articles = result.value.getValue();
      return this.ok(res, articles);
    } catch (error) {
      console.log(error);
      return this.fail(res, error);
    }
  };
}
