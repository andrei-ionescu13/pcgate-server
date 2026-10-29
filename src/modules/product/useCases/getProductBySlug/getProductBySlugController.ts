import { Request, Response } from 'express';
import { BaseController } from '../../../../baseController';
import { GetProductBySlugRequestDto } from './getProductBySlugRequestDto';
import { GetProductBySlugUseCase } from './getProductBySlugUseCase';
import { UseCaseErrors } from '../../../../useCaseErrors';

export class GetProductBySlugController extends BaseController {
  constructor(private useCase: GetProductBySlugUseCase) {
    super();
    this.useCase = useCase;
  }

  executeImpl = async (req: Request, res: Response) => {
    const dto: GetProductBySlugRequestDto = {
      slug: req.params.slug,
      currency: req.cookies.currency || 'USD',
    };

    try {
      const result = await this.useCase.execute(dto);

      if (result.isErr()) {
        const error = result.error;

        switch (error.constructor) {
          case UseCaseErrors.NotFound:
            return this.notFound(res, error.message);

          default:
            return this.fail(res, error.message);
        }
      }

      const product = result.value;
      return this.ok(res, product);
    } catch (error) {
      return this.fail(res, error);
    }
  };
}
