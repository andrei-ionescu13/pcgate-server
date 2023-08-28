import { Response } from 'express';
import { BaseController } from '../../../BaseController';
import { DecodedRequest } from '../../../DecodedRequest';
import { AddProductToWishlistRequestDto } from './AddProductToWishlistRequestDto';
import {
  AddProductToWishlistErrors,
  AddProductToWishlistUseCase,
} from './AddProductToWishlistUseCase';

export class AddProductToWishlistController extends BaseController {
  constructor(private useCase: AddProductToWishlistUseCase) {
    super();
    this.useCase = useCase;
  }

  executeImpl = async (req: DecodedRequest, res: Response) => {
    const dto: AddProductToWishlistRequestDto = {
      productId: req.body.productId,
      userId: req.user,
    };

    try {
      const result = await this.useCase.execute(dto);

      if (result.isLeft()) {
        const error = result.value;

        switch (error.constructor) {
          case AddProductToWishlistErrors.UserNotFound:
            return this.notFound(res, error.getValue().message);

          case AddProductToWishlistErrors.ProductNotFound:
            return this.notFound(res, error.getValue().message);

          case AddProductToWishlistErrors.ProductAlreadyWishlisted:
            return this.forbidden(res, error.getValue().message);

          default:
            return this.fail(res, error);
        }
      }

      return this.ok(res, req.body.productId);
    } catch (error) {
      console.log(error);
      return this.fail(res, error);
    }
  };
}
