import { Request, Response } from 'express';
import { BaseController } from '../../../BaseController';
import { ListCurenciesRequestDto } from './ListCurenciesRequestDto';
import { ListCurenciesUseCase } from './ListCurenciesUseCase';

export class ListCurenciesController extends BaseController {
  constructor(private useCase: ListCurenciesUseCase) {
    super();
    this.useCase = useCase;
  }

  executeImpl = async (req: Request, res: Response) => {
    try {
      const result = await this.useCase.execute();

      if (result.isLeft()) {
        const error = result.value.getErrorValue();

        switch (error.constructor) {
          default:
            return this.fail(res, error);
        }
      }

      const currencies = result.value.getValue();

      return this.ok(res, currencies);
    } catch (error) {
      console.log(error);
      return this.fail(res, error);
    }
  };
}
