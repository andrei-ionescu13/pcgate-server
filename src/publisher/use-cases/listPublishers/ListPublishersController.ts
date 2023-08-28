import { Request, Response } from 'express';
import { BaseController } from '../../../BaseController';
import { ListPublishersRequestDto } from './ListPublishersRequestDto';
import { ListPublishersUseCase } from './ListPublishersUseCase';

export class ListPublishersController extends BaseController {
  constructor(private useCase: ListPublishersUseCase) {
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

      const publishers = result.value.getValue();
      return this.ok(res, publishers);
    } catch (error) {
      console.log(error);
      return this.fail(res, error);
    }
  };
}
