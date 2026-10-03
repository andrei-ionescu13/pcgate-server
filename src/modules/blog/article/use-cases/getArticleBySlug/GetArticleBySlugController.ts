import { Request, Response } from 'express';
import { GetArticleBySlugRequestDto } from './GetArticleBySlugRequestDto';
import { GetArticleBySlugUseCase } from './GetArticleBySlugUseCase';
import { BaseController } from '../../../../../BaseController';

export class GetArticleBySlugController extends BaseController {
  constructor(private useCase: GetArticleBySlugUseCase) {
    super();
    this.useCase = useCase;
  }

  executeImpl = async (req: Request, res: Response) => {
    const dto: GetArticleBySlugRequestDto = { slug: req.params.slug as string };

    try {
      const result = await this.useCase.execute(dto);

      if (result.isErr()) {
        const error = result.error;

        switch (error.constructor) {
          default:
            return this.fail(res, error.message);
        }
      }

      const article = result.value;
      return this.ok(res, {
        article,
      });
    } catch (err) {
      return this.fail(res, err);
    }
  };
}
