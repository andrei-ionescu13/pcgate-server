import { Request, Response } from 'express';
import { AppError } from '../../../AppError';
import { BaseController } from '../../../BaseController';
import { DecodedRequest } from '../../../DecodedRequest';
import { GetOrderRequestDto } from './GetOrderRequestDto';
import { GetOrderUseCase } from './GetOrderUseCase';

export class GetOrderController extends BaseController {
  constructor(private useCase: GetOrderUseCase) {
    super();
    this.useCase = useCase;
  }

  executeImpl = async (req: DecodedRequest, res: Response) => {
    const dto: GetOrderRequestDto = {
      orderId: req.params.orderId,
      userId: req.user,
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

      const order = result.value.getValue();

      return this.ok(res, order);
    } catch (error) {
      console.log(error);
      return this.fail(res, error);
    }
  };
}
