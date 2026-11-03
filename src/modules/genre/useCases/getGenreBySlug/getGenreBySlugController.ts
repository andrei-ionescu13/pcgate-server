import { Request, Response } from 'express';
import { GetGenreBySlugRequestDto } from './getGenreBySlugRequestDto';
import { GetGenreBySlugUseCase } from './getGenreBySlugUseCase';
import { UseCaseErrors } from '../../../../useCaseErrors';
import { BaseController } from '../../../../baseController';

export class GetGenreBySlugController extends BaseController {
  constructor(private useCase: GetGenreBySlugUseCase) {
    super();
    this.useCase = useCase;
  }

  executeImpl = async (req: Request, res: Response) => {
    const dto: GetGenreBySlugRequestDto = {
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

      const genre = result.value;
      return this.ok(res, genre);
    } catch (error) {
      console.trace(error);
      return this.fail(res, error);
    }
  };
}
