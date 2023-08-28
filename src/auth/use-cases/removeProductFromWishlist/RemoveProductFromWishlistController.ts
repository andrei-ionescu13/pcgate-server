import { Request, Response } from 'express';
import { BaseController } from '../../../BaseController';
import { DecodedRequest } from '../../../DecodedRequest';
import { RemoveProductFromWishlistRequestDto } from './RemoveProductFromWishlistRequestDto';
import {
  RemoveProductFromWishlistErrors,
  RemoveProductFromWishlistUseCase,
} from './RemoveProductFromWishlistUseCase';

export class RemoveProductFromWishlistController extends BaseController {
  constructor(private useCase: RemoveProductFromWishlistUseCase) {
    super();
    this.useCase = useCase;
  }

  executeImpl = async (req: DecodedRequest, res: Response) => {
    const dto: RemoveProductFromWishlistRequestDto = {
      productId: req.body.productId,
      userId: req.user,
    };

    try {
      const result = await this.useCase.execute(dto);

      if (result.isLeft()) {
        const error = result.value;

        switch (error.constructor) {
          case RemoveProductFromWishlistErrors.UserNotFound:
            return this.notFound(res, error.getValue().message);

          case RemoveProductFromWishlistErrors.ProductNotFound:
            return this.notFound(res, error.getValue().message);

          case RemoveProductFromWishlistErrors.ProductNotWishlisted:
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
