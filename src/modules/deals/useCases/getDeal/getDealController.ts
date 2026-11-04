import { Request, Response } from 'express';
import { BaseController } from '../../../../baseController';
import { GetDealUseCase } from './getDealUseCase';
import { UseCaseErrors } from '../../../../useCaseErrors';
import * as z from 'zod';
import { zodRequestValidationError } from '../../../../zodErrors';

const schema = z.object({
  slug: z.string(),
});

export type GetDealRequestDto = z.infer<typeof schema>;

export class GetDealController extends BaseController {
  constructor(private useCase: GetDealUseCase) {
    super();
    this.useCase = useCase;
  }

  executeImpl = async (req: Request, res: Response) => {
    const validation = schema.safeParse({
      slug: req.params.slug,
    });

    if (validation.error) {
      console.trace(validation.error);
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
            return this.fail(res, error);
        }
      }

      const deal = result.value;
      return this.ok(res, deal);
    } catch (error) {
      console.trace(error);
      return this.fail(res, error);
    }
  };
}
