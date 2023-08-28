import { Request, Response } from 'express';
import { BaseController } from '../../../BaseController';
import { GetArticleBySlugRequestDto } from './GetArticleBySlugRequestDto';
import { GetArticleBySlugUseCase } from './GetArticleBySlugUseCase';

export class GetArticleBySlugController extends BaseController {
  constructor(private useCase: GetArticleBySlugUseCase) {
    super();
    this.useCase = useCase;
  }

  executeImpl = async (req: Request, res: Response) => {
    const dto: GetArticleBySlugRequestDto = { slug: req.params.slug as string };

    try {
      const result = await this.useCase.execute(dto);

      if (result.isLeft()) {
        const error = result.value;

        switch (error.constructor) {
          default:
            return this.fail(res, error.getErrorValue().message);
        }
      } else {
        const article = result.value.getValue();
        return this.ok(res, {
          article,
        });
      }
    } catch (err) {
      return this.fail(res, err);
    }
  };
}
