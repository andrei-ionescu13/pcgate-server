import { Request, Response } from 'express';
import { BaseController } from '../../../BaseController';
import { ListDealsRequestDto } from './listDealsRequestDto';
import { ListDealsUseCase } from './listDealsUseCase';

export class ListDealsController extends BaseController {
  constructor(private useCase: ListDealsUseCase) {
    super();
    this.useCase = useCase;
  }

  executeImpl = async (req: Request, res: Response) => {
    const dto: ListDealsRequestDto = {};

    try {
      const result = await this.useCase.execute(dto);

      if (result.isLeft()) {
        const error = result.value;

        switch (error.constructor) {
          default:
            return this.fail(res, error);
        }
      }

      const deals = result.value.getValue();
      return this.ok(res, deals);
    } catch (error) {
      console.log(error);
      return this.fail(res, error);
    }
  };
}
