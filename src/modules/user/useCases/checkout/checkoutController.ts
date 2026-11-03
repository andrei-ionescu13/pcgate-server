import { Request, Response } from 'express';
import { BaseController } from '../../../../baseController';
import { CheckoutRequestDto } from './checkoutRequestDto';
import { CheckoutUseCase } from './checkoutUseCase';
import { DecodedRequest } from '../../../../decodedRequest';

export class CheckoutController extends BaseController {
  constructor(private useCase: CheckoutUseCase) {
    super();
    this.useCase = useCase;
  }

  executeImpl = async (req: DecodedRequest, res: Response) => {
    const dto: CheckoutRequestDto = {
      userId: req.user,
      currency: req.cookies.currency,
    };

    try {
      const result = await this.useCase.execute(dto);

      if (result.isErr()) {
        const error = result.error;

        switch (error.constructor) {
          default:
            return this.fail(res, error);
        }
      }
      const url = result.value;
      return this.ok(res, url);
    } catch (error) {
      console.trace(error);
      return this.fail(res, error);
    }
  };
}
