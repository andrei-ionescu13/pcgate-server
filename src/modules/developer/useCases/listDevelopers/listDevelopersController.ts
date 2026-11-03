import { Request, Response } from 'express';
import { ListDevelopersUseCase } from './listDevelopersUseCase';
import { BaseController } from '../../../../baseController';

export class ListDevelopersController extends BaseController {
  constructor(private useCase: ListDevelopersUseCase) {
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

      const developers = result.value;
      return this.ok(res, developers);
    } catch (error) {
      console.trace(error);
      return this.fail(res, error);
    }
  };
}
