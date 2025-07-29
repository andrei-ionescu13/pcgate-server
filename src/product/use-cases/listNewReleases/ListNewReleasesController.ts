import { Request, Response } from 'express';
import { BaseController } from '../../../BaseController';
import { ListNewReleasesRequestDto } from './ListNewReleasesRequestDto';
import { ListNewReleasesUseCase } from './ListNewReleasesUseCase';

export class ListNewReleasesController extends BaseController {
  constructor(private useCase: ListNewReleasesUseCase) {
    super();
    this.useCase = useCase;
  }

  executeImpl = async (req: Request, res: Response) => {
    const dto: ListNewReleasesRequestDto = {
      currency: req.cookies.currency,
    };

    try {
      const result = await this.useCase.execute(dto);

      if (result.isLeft()) {
        const error = result.value.getErrorValue();

        switch (error.constructor) {
          default:
            return this.fail(res, error);
        }
      }

      const products = result.value.getValue();
      return this.ok(res, products);
    } catch (error) {
      console.log(error);
      return this.fail(res, error);
    }
  };
}
