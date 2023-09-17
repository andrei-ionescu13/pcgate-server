import { Request, Response } from 'express';
import { BaseController } from '../../../BaseController';
import { GetGenreBySlugRequestDto } from './getGenreBySlugRequestDto';
import { GetGenreBySlugUseCase } from './getGenreBySlugUseCase';
import { AppError } from '../../../AppError';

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

      if (result.isLeft()) {
        const error = result.value;
        console.log(error);
        switch (error.constructor) {
          case AppError.NotFound:
            return this.notFound(res, error.getErrorValue().message);

          default:
            return this.fail(res, error);
        }
      }

      const genre = result.value.getValue();

      return this.ok(res, genre);
    } catch (error) {
      console.log(error);
      return this.fail(res, error);
    }
  };
}
