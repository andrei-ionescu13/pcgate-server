import { Response } from 'express';
import { BaseController } from '../../../../baseController';
import { DecodedRequest } from '../../../../decodedRequest';
import { AddProductToWishlistRequestDto } from './addProductToWishlistRequestDto';
import { AddProductToWishlistUseCase } from './addProductToWishlistUseCase';
import { UseCaseErrors } from '../../../../useCaseErrors';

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

      if (result.isErr()) {
        const error = result.error;

        switch (error.constructor) {
          case UseCaseErrors.NotFound:
            return this.notFound(res, error.message);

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
