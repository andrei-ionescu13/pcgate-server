import { Request, Response } from 'express';
import { BaseController } from '../../../../baseController';
import { ListDealProductsBySlugRequestDto } from './ListCollectionProductsBySlugRequestDto';
import { ListDealProductsBySlugUseCase } from './ListCollectionProductsBySlugUseCase';
import * as z from 'zod';
import { zodRequestValidationError } from '../../../../zodErrors';

export class ListDealProductsBySlugController extends BaseController {
  constructor(private useCase: ListDealProductsBySlugUseCase) {
    super();
    this.useCase = useCase;
  }

  executeImpl = async (req: Request, res: Response) => {
    const schema = z.object({
      page: z.coerce.number().optional(),
      slug: z.string(),
      currency: z.string().length(3).optional(),
    });

    const validation = schema.safeParse({
      page: req.query.page,
      slug: req.params.slug,
      currency: req.cookies.currency,
    });

    if (validation.error) {
      return this.forbidden(res, zodRequestValidationError(validation.error).message);
    }

    const dto: ListDealProductsBySlugRequestDto = validation.data;

    try {
      const result = await this.useCase.execute(dto);

      if (result.isErr()) {
        const error = result.error;

        switch (error.constructor) {
          default:
            return this.fail(res, error);
        }
      }

      const value = result.value;
      return this.ok(res, value);
    } catch (error) {
      console.trace(error);
      return this.fail(res, error);
    }
  };
}
