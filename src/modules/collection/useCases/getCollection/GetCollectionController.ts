import { Request, Response } from 'express';
import { BaseController } from '../../../../baseController';
import { GetCollectionErrors, GetCollectionUseCase } from './GetCollectionUseCase';
import { zodRequestValidationError } from '../../../../zodErrors';
import * as z from 'zod';

const schema = z.object({
  slug: z.string(),
});

export type GetCollectionRequestDto = z.infer<typeof schema>;

export class GetCollectionController extends BaseController {
  constructor(private useCase: GetCollectionUseCase) {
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
          case GetCollectionErrors.NotFoundError:
            return this.notFound(res, error.message);

          default:
            return this.fail(res, error);
        }
      }
      const collection = result.value;
      return this.ok(res, collection);
    } catch (error) {
      console.trace(error);
      return this.fail(res, error);
    }
  };
}
