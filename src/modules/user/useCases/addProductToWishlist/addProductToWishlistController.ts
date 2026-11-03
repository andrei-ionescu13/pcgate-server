import { Response } from 'express';
import { BaseController } from '../../../../baseController';
import { DecodedRequest } from '../../../../decodedRequest';
import { AddProductToWishlistRequestDto } from './addProductToWishlistRequestDto';
import { AddProductToWishlistUseCase } from './addProductToWishlistUseCase';
import { UseCaseErrors } from '../../../../useCaseErrors';
import { zodRequestValidationError } from '../../../../zodErrors';
import * as z from 'zod';

export class AddProductToWishlistController extends BaseController {
  constructor(private useCase: AddProductToWishlistUseCase) {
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

    const dto: AddProductToWishlistRequestDto = validation.data;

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
      console.trace(error);
      return this.fail(res, error);
    }
  };
}
