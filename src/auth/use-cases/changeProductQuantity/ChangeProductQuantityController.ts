import { Request, Response } from 'express';
import { not } from 'joi';
import { AppError } from '../../../AppError';
import { BaseController } from '../../../BaseController';
import { DecodedRequest } from '../../../DecodedRequest';
import { ChangeProductQuantityRequestDto } from './ChangeProductQuantityRequestDto';
import {
  ChangeProductQuantityErrors,
  ChangeProductQuantityUseCase,
} from './ChangeProductQuantityUseCase';

export class ChangeProductQuantityController extends BaseController {
  constructor(private useCase: ChangeProductQuantityUseCase) {
    super();
    this.useCase = useCase;
  }

  executeImpl = async (req: DecodedRequest, res: Response) => {
    const body = req.body;
    const dto: ChangeProductQuantityRequestDto = {
      userId: req.user,
      currency: req.cookies?.preferredCurrency,
      productId: body.productId,
      quantity: Number.parseInt(body?.quantity),
    };

    try {
      const result = await this.useCase.execute(dto);

      if (result.isLeft()) {
        const error = result.value;

        switch (error.constructor) {
          case AppError.NotFound:
            return this.notFound(res, error.getErrorValue().message);

          case ChangeProductQuantityErrors.ProductHasPromocodeAppliedError:
            return this.forbidden(res, error.getErrorValue().message);

          case ChangeProductQuantityErrors.ProductNotInCartError:
            return this.forbidden(res, error.getErrorValue().message);

          case ChangeProductQuantityErrors.QuantityNotAllowedError:
            return this.forbidden(res, error.getErrorValue().message);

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
