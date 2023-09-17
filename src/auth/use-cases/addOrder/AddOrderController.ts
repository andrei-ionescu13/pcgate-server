import { Request, Response } from 'express';
import { not } from 'joi';
import { AppError } from '../../../AppError';
import { BaseController } from '../../../BaseController';
import { DecodedRequest } from '../../../DecodedRequest';
import { AddOrderRequestDto } from './AddOrderRequestDto';
import { AddOrderUseCase } from './AddOrderUseCase';

export class AddOrderController extends BaseController {
  constructor(private useCase: AddOrderUseCase) {
    super();
    this.useCase = useCase;
  }

  executeImpl = async (req: DecodedRequest, res: Response) => {
    const dto: AddOrderRequestDto = {
      userId: req.user,
      currency: req.cookies.preferredCurrency,
    };

    try {
      const result = await this.useCase.execute(dto);

      if (result.isLeft()) {
        const error = result.value;

        switch (error.constructor) {
          case AppError.NotFound:
            return this.notFound(res, error.getErrorValue().message);

          default:
            return this.fail(res, error);
        }
      }

      const cart = result.value.getValue();

      return this.ok(res, cart);
    } catch (error) {
      console.log(error);
      return this.fail(res, error);
    }
  };
}
