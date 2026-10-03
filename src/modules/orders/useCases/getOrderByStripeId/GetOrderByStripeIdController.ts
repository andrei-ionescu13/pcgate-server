import { Response } from 'express';
import { UseCaseErrors } from '../../../../AppError';
import { BaseController } from '../../../../BaseController';
import { DecodedRequest } from '../../../../DecodedRequest';
import { GetOrderByStripeIdRequestDto } from './GetOrderByStripeIdDto';
import { GetOrderByStripeIdUseCase } from './GetOrderByStripeIdUseCase';

export class GetOrderByStripeIdController extends BaseController {
  constructor(private useCase: GetOrderByStripeIdUseCase) {
    super();
    this.useCase = useCase;
  }

  executeImpl = async (req: DecodedRequest, res: Response) => {
    const dto: GetOrderByStripeIdRequestDto = {
      stripeId: req.params.stripeId,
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
      console.log(error);
      return this.fail(res, error);
    }
  };
}
