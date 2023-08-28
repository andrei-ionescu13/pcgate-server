import { Request, Response } from 'express';
import { AppError } from '../../../AppError';
import { BaseController } from '../../../BaseController';
import { DecodedRequest } from '../../../DecodedRequest';
import { GetUserCartRequestDto } from './GetUserCartRequestDto';
import { GetUserCartUseCase } from './GetUserCartUseCase';

export class GetUserCartController extends BaseController {
  constructor(private useCase: GetUserCartUseCase) {
    super();
    this.useCase = useCase;
  }

  executeImpl = async (req: DecodedRequest, res: Response) => {
    const dto: GetUserCartRequestDto = {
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
