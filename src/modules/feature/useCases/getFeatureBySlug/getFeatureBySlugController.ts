import { Request, Response } from 'express';
import { GetFeatureBySlugRequestDto } from './getFeatureBySlugRequestDto';
import { GetFeatureBySlugUseCase } from './getFeatureBySlugUseCase';
import { BaseController } from '../../../../baseController';
import { UseCaseErrors } from '../../../../useCaseErrors';

export class GetFeatureBySlugController extends BaseController {
  constructor(private useCase: GetFeatureBySlugUseCase) {
    super();
    this.useCase = useCase;
  }

  executeImpl = async (req: Request, res: Response) => {
    const dto: GetFeatureBySlugRequestDto = {
      slug: req.params.slug,
    };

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
