import { Request, Response } from 'express';
import { GetFeatureBySlugUseCase } from './getFeatureBySlugUseCase';
import { BaseController } from '../../../../baseController';
import { UseCaseErrors } from '../../../../useCaseErrors';
import { zodRequestValidationError } from '../../../../zodErrors';
import * as z from 'zod';

const schema = z.object({
  slug: z.string(),
});

export type GetFeatureBySlugRequestDto = z.infer<typeof schema>;

export class GetFeatureBySlugController extends BaseController {
  constructor(private useCase: GetFeatureBySlugUseCase) {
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
          case UseCaseErrors.NotFound:
            return this.notFound(res, error.message);

          default:
            return this.fail(res, error);
        }
      }

      const feature = result.value;
      return this.ok(res, feature);
    } catch (error) {
      console.trace(error);
      return this.fail(res, error);
    }
  };
}
