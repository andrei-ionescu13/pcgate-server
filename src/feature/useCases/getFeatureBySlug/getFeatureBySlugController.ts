import { Request, Response } from 'express';
import { BaseController } from '../../../BaseController';
import { GetFeatureBySlugRequestDto } from './getFeatureBySlugRequestDto';
import { GetFeatureBySlugUseCase } from './getFeatureBySlugUseCase';
import { AppError } from '../../../AppError';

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

      if (result.isLeft()) {
        const error = result.value;

        switch (error.constructor) {
          case AppError.NotFound:
            return this.notFound(res, error.getValue().message);

          default:
            return this.fail(res, error);
        }
      }

      const feature = result.value.getValue();
      return this.ok(res, feature);
    } catch (error) {
      console.log(error);
      return this.fail(res, error);
    }
  };
}
