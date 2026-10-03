import { Request, Response } from 'express';
import { BaseController } from '../../../BaseController';
import { GetDeveloperBySlugRequestDto } from './getDeveloperBySlugRequestDto';
import { GetDeveloperBySlugUseCase } from './getDeveloperBySlugUseCase';
import { UseCaseErrors } from '../../../AppError';

export class GetDeveloperBySlugController extends BaseController {
  constructor(private useCase: GetDeveloperBySlugUseCase) {
    super();
    this.useCase = useCase;
  }

  executeImpl = async (req: Request, res: Response) => {
    const dto: GetDeveloperBySlugRequestDto = {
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

      const developer = result.value;
      return this.ok(res, developer);
    } catch (error) {
      console.log(error);
      return this.fail(res, error);
    }
  };
}
