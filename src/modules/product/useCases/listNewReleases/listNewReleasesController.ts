import { Request, Response } from 'express';
import { BaseController } from '../../../../baseController';
import { ListNewReleasesUseCase } from './listNewReleasesUseCase';
import * as z from 'zod';
import { zodRequestValidationError } from '../../../../zodErrors';

const schema = z.object({
  currency: z.string().default('USD'),
});

export type ListNewReleasesRequestDto = z.infer<typeof schema>;

export class ListNewReleasesController extends BaseController {
  constructor(private useCase: ListNewReleasesUseCase) {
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
          default:
            return this.fail(res, error);
        }
      }

      const products = result.value;
      return this.ok(res, products);
    } catch (error) {
      console.trace(error);
      return this.fail(res, error);
    }
  };
}
