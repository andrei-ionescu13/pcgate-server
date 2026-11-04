import { Request, Response } from 'express';
import { SearchArticlesUseCase } from './SearchArticlesUseCase';
import { BaseController } from '../../../../../baseController';
import { zodRequestValidationError } from '../../../../../zodErrors';
import * as z from 'zod';

const schema = z.object({
  category: z.string().optional(),
  keyword: z.string().optional(),
  tag: z.string().optional(),
  limit: z.coerce.number().optional(),
  page: z.coerce.number().optional(),
});

export type SearchArticlesRequestDto = z.infer<typeof schema>;

export class SearchArticlesController extends BaseController {
  constructor(private useCase: SearchArticlesUseCase) {
    super();
    this.useCase = useCase;
  }

  executeImpl = async (req: Request, res: Response) => {
    const query = req.query;

    const validation = schema.safeParse({
      category: query.category,
      keyword: query.keyword,
      tag: query.tag,
      limit: query.limit,
      page: query.page,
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
      } else {
        const value = result.value;
        return this.ok(res, value);
      }
    } catch (err) {
      return this.fail(res, err);
    }
  };
}
