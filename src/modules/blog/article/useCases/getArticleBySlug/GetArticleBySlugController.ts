import { Request, Response } from 'express';
import { GetArticleBySlugUseCase } from './GetArticleBySlugUseCase';
import { BaseController } from '../../../../../baseController';
import * as z from 'zod';
import { zodRequestValidationError } from '../../../../../zodErrors';

const schema = z.object({
  slug: z.string(),
});

export type GetArticleBySlugRequestDto = z.infer<typeof schema>;

export class GetArticleBySlugController extends BaseController {
  constructor(private useCase: GetArticleBySlugUseCase) {
    super();
    this.useCase = useCase;
  }

  executeImpl = async (req: Request, res: Response) => {
    const validation = schema.safeParse({
      slug: req.params.slug,
    });

    if (validation.error) {
      return this.forbidden(res, zodRequestValidationError(validation.error).message);
    }

    const dto = validation.data;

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
