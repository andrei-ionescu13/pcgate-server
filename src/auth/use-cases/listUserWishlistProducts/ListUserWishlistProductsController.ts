import { Request, Response } from 'express';
import { BaseController } from '../../../BaseController';
import { DecodedRequest } from '../../../DecodedRequest';
import { ListUserWishlistProductsRequestDto } from './ListUserWishlistProductsRequestDto';
import {
  ListUserWishlistProductsErrors,
  ListUserWishlistProductsUseCase,
} from './ListUserWishlistProductsUseCase';

export class ListUserWishlistProductsController extends BaseController {
  constructor(private useCase: ListUserWishlistProductsUseCase) {
    super();
    this.useCase = useCase;
  }

  executeImpl = async (req: DecodedRequest, res: Response) => {
    const dto: ListUserWishlistProductsRequestDto = { userId: req.user };

    try {
      const result = await this.useCase.execute(dto);

      if (result.isLeft()) {
        const error = result.value;

        switch (error.constructor) {
          case ListUserWishlistProductsErrors.NotFoundError:
            return this.notFound(res, error.getErrorValue().message);

          default:
            return this.fail(res, error);
        }
      }

      const products = result.value.getValue();

      return this.ok(res, products);
    } catch (error) {
      console.log(error);
      return this.fail(res, error);
    }
  };
}
