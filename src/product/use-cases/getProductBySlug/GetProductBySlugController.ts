import { Request, Response } from 'express';
import { BaseController } from '../../../BaseController';
import { GetProductBySlugUseErrors } from './GetProductBySlugErrors';
import { GetProductBySlugRequestDto } from './GetProductBySlugRequestDto';
import { GetProductBySlugUseCase } from './GetProductBySlugUseCase';

export class GetProductBySlugController extends BaseController {
  constructor(private useCase: GetProductBySlugUseCase) {
    super();
    this.useCase = useCase;
  }

  executeImpl = async (req: Request, res: Response) => {
    const dto: GetProductBySlugRequestDto = {
      slug: req.params.slug,
      currency: req.cookies.currency,
    };

    try {
      const result = await this.useCase.execute(dto);

      if (result.isLeft()) {
        const error = result.value.getErrorValue();

        switch (error.constructor) {
          case GetProductBySlugUseErrors.NotFoundError:
            return this.notFound(res, error.message);

          default:
            return this.fail(res, error.message);
        }
      }

      const product = result.value.getValue();

      return this.ok(res, product);
    } catch (error) {
      return this.fail(res, error);
    }
  };
}
