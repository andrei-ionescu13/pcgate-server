import { Request, Response } from 'express';
import { BaseController } from '../../../BaseController';
import { ListNewReleasesUseCase } from './ListNewReleasesUseCase';

export class ListNewReleasesController extends BaseController {
  constructor(private useCase: ListNewReleasesUseCase) {
    super();
    this.useCase = useCase;
  }

  executeImpl = async (_: Request, res: Response) => {
    try {
      const result = await this.useCase.execute();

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
