import { Request, Response } from 'express';
import { BaseController } from '../../../../baseController';
import { GetProductBySlugUseCase } from './getProductBySlugUseCase';
import { UseCaseErrors } from '../../../../useCaseErrors';
import * as z from 'zod';
import { zodRequestValidationError } from '../../../../zodErrors';

const schema = z.object({
  slug: z.string(),
  currency: z.string().default('USD'),
});

export type GetProductBySlugRequestDto = z.infer<typeof schema>;

export class GetProductBySlugController extends BaseController {
  constructor(private useCase: GetProductBySlugUseCase) {
    super();
    this.useCase = useCase;
  }

  executeImpl = async (req: Request, res: Response) => {
    const validation = schema.safeParse({
      slug: req.params.slug,
      currency: req.cookies.currency,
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
          case UseCaseErrors.NotFound:
            return this.notFound(res, error.message);

          default:
            return this.fail(res, error.message);
        }
      }

      const product = result.value;
      return this.ok(res, product);
    } catch (error) {
      return this.fail(res, error);
    }
  };
}
