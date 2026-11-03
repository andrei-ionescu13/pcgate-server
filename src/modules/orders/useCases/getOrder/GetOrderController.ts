import { Response } from 'express';
import { UseCaseErrors } from '../../../../useCaseErrors';
import { BaseController } from '../../../../baseController';
import { DecodedRequest } from '../../../../decodedRequest';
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

      if (result.isErr()) {
        const error = result.error;

        switch (error.constructor) {
          case UseCaseErrors.NotFound:
            return this.notFound(res, error.message);

          default:
            return this.fail(res, error);
        }
      }

      const order = result.value;
      return this.ok(res, order);
    } catch (error) {
      console.trace(error);
      return this.fail(res, error);
    }
  };
}
