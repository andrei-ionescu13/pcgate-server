import { Request, Response } from 'express';
import { BaseController } from '../../../../baseController';
import { DecodedRequest } from '../../../../decodedRequest';
import { UseCaseErrors } from '../../../../useCaseErrors';
import { ListUserWishlistProductsRequestDto } from './listUserWishlistProductsRequestDto';
import { ListUserWishlistProductsUseCase } from './listUserWishlistProductsUseCase';

export class ListUserWishlistProductsController extends BaseController {
  constructor(private useCase: ListUserWishlistProductsUseCase) {
    super();
    this.useCase = useCase;
  }

  executeImpl = async (req: DecodedRequest, res: Response) => {
    const dto: ListUserWishlistProductsRequestDto = { userId: req.user };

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

      const products = result.value;
      return this.ok(res, products);
    } catch (error) {
      console.trace(error);
      return this.fail(res, error);
    }
  };
}
