import { Request, Response } from 'express';
import { BaseController } from '../../../../baseController';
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

      if (result.isErr()) {
        const error = result.error;

        switch (error.constructor) {
          default:
            return this.fail(res, error);
        }
      }

      const deals = result.value;
      return this.ok(res, deals);
    } catch (error) {
      console.trace(error);
      return this.fail(res, error);
    }
  };
}
