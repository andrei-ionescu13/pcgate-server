import { Request, Response } from 'express';
import { BaseController } from '../../../../baseController';
import { DecodedRequest } from '../../../../decodedRequest';
import { RemoveProductFromWishlistRequestDto } from './removeProductFromWishlistRequestDto';
import {
  RemoveProductFromWishlistErrors,
  RemoveProductFromWishlistUseCase,
} from './removeProductFromWishlistUseCase';
import * as z from 'zod';
import { zodRequestValidationError } from '../../../../zodErrors';
import { UseCaseErrors } from '../../../../useCaseErrors';

export class RemoveProductFromWishlistController extends BaseController {
  constructor(private useCase: RemoveProductFromWishlistUseCase) {
    super();
    this.useCase = useCase;
  }

  executeImpl = async (req: DecodedRequest, res: Response) => {
    const schema = z.object({
      productId: z.uuidv7(),
      userId: z.uuidv7(),
    });

    const validation = schema.safeParse({
      productId: req.body.productId,
      userId: req.user,
    });

    if (validation.error) {
      return this.forbidden(res, zodRequestValidationError(validation.error).message);
    }

    const dto: RemoveProductFromWishlistRequestDto = validation.data;

    try {
      const result = await this.useCase.execute(dto);

      if (result.isErr()) {
        const error = result.error;

        switch (error.constructor) {
          case UseCaseErrors.NotFound:
            return this.notFound(res, error.message);

          case RemoveProductFromWishlistErrors.ProductNotWishlisted:
            return this.forbidden(res, error.message);

          default:
            return this.fail(res, error);
        }
      }

      return this.ok(res, req.body.productId);
    } catch (error) {
      console.trace(error);
      return this.fail(res, error);
    }
  };
}
