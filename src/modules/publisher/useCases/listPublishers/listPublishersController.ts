import { Request, Response } from 'express';
import { BaseController } from '../../../../baseController';
import { ListPublishersUseCase } from './listPublishersUseCase';

export class ListPublishersController extends BaseController {
  constructor(private useCase: ListPublishersUseCase) {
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

      const publishers = result.value;
      return this.ok(res, publishers);
    } catch (error) {
      console.trace(error);
      return this.fail(res, error);
    }
  };
}
