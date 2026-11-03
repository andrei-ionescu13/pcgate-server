import { Request, Response } from 'express';
import { BaseController } from '../../../../baseController';
import { ListCurenciesRequestDto } from './listCurenciesRequestDto';
import { ListCurenciesUseCase } from './listCurenciesUseCase';

export class ListCurenciesController extends BaseController {
  constructor(private useCase: ListCurenciesUseCase) {
    super();
    this.useCase = useCase;
  }

  executeImpl = async (req: Request, res: Response) => {
    try {
      const result = await this.useCase.execute();

      if (result.isErr()) {
        const error = result.error;

        switch (error.constructor) {
          default:
            return this.fail(res, error);
        }
      }

      const currencies = result.value;
      return this.ok(res, currencies);
    } catch (error) {
      console.trace(error);
      return this.fail(res, error);
    }
  };
}
