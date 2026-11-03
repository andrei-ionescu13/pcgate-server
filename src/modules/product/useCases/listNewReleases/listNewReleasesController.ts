import { Request, Response } from 'express';
import { BaseController } from '../../../../baseController';
import { ListNewReleasesRequestDto } from './listNewReleasesRequestDto';
import { ListNewReleasesUseCase } from './listNewReleasesUseCase';

export class ListNewReleasesController extends BaseController {
  constructor(private useCase: ListNewReleasesUseCase) {
    super();
    this.useCase = useCase;
  }

  executeImpl = async (req: Request, res: Response) => {
    const dto: ListNewReleasesRequestDto = {
      currency: req.cookies.currency || 'USD',
    };

    try {
      const result = await this.useCase.execute(dto);

      if (result.isErr()) {
        const error = result.error;

        switch (error.constructor) {
          default:
            return this.fail(res, error);
        }
      }

      const products = result.value;
      return this.ok(res, products);
    } catch (error) {
      console.trace(error);
      return this.fail(res, error);
    }
  };
}
