import { Request, Response } from 'express';
import { BaseController } from '../../../BaseController';
import { CheckoutRequestDto } from './checkoutRequestDto';
import { CheckoutUseCase } from './checkoutUseCase';
import { DecodedRequest } from '../../../DecodedRequest';

export class CheckoutController extends BaseController {
  constructor(private useCase: CheckoutUseCase) {
    super();
    this.useCase = useCase;
  }

  executeImpl = async (req: DecodedRequest, res: Response) => {
    const dto: CheckoutRequestDto = {
      userId: req.user,
      currency: req.cookies.currency,
    }

    try {
      const result = await this.useCase.execute(dto);

      if (result.isLeft()) {
        const error = result.value;

        switch (error.constructor) {
          default:
            return this.fail(res, error);
        }
      }
      const url = result.value.getValue();

      return this.ok(res, url);

    } catch (error) {
      console.log(error);
      return this.fail(res, error);
    }
  }
}