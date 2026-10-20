import { Request, Response } from 'express';
import { AppError } from '../../../../useCaseErrors';
import { BaseController } from '../../../../baseController';
import { DecodedRequest } from '../../../../decodedRequest';
import { AddProductToCartRequestDto } from './addProductToCartRequestDto';
import { AddProductToCartErrors, AddProductToCartUseCase } from './addProductToCartUseCase';

export class AddProductToCartController extends BaseController {
  constructor(private useCase: AddProductToCartUseCase) {
    super();
    this.useCase = useCase;
  }

  executeImpl = async (req: DecodedRequest, res: Response) => {
    const dto: AddProductToCartRequestDto = {
      userId: req.user,
      productId: req.body.productId,
      currency: req.cookies.currency || 'USD',
    };

    try {
      const result = await this.useCase.execute(dto);

      if (result.isLeft()) {
        const error = result.value;

        switch (error.constructor) {
          case UseCaseErrors.NotFound:
            return this.notFound(res, error.getErrorValue().message);

          case AddProductToCartErrors.ProductNotAvailableError:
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
