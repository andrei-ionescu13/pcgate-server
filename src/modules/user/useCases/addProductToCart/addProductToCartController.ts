import { Response } from 'express';
import { UseCaseErrors } from '../../../../useCaseErrors';
import { BaseController } from '../../../../baseController';
import { DecodedRequest } from '../../../../decodedRequest';
import { AddProductToCartErrors, AddProductToCartUseCase } from './addProductToCartUseCase';
import { zodRequestValidationError } from '../../../../zodErrors';
import * as z from 'zod';

const schema = z.object({
  userId: z.uuidv7(),
  productId: z.uuidv7(),
  currency: z.string().length(3).default('USD'),
});

export type AddProductToCartRequestDto = z.infer<typeof schema>;

export class AddProductToCartController extends BaseController {
  constructor(private useCase: AddProductToCartUseCase) {
    super();
    this.useCase = useCase;
  }

  executeImpl = async (req: DecodedRequest, res: Response) => {
    const validation = schema.safeParse({
      userId: req.user,
      productId: req.body.productId,
      currency: req.cookies.currency,
    });

    if (validation.error) {
      return this.forbidden(res, zodRequestValidationError(validation.error).message);
    }

    const dto = validation.data;

    try {
      const result = await this.useCase.execute(dto);

      if (result.isErr()) {
        const error = result.error;

        switch (error.constructor) {
          case UseCaseErrors.NotFound:
            return this.notFound(res, error.message);

          case AddProductToCartErrors.ProductNotAvailableError:
            return this.forbidden(res, error.message);

          default:
            return this.fail(res, error);
        }
      }

      const cart = result.value;
      return this.ok(res, cart);
    } catch (error) {
      console.trace(error);
      return this.fail(res, error);
    }
  };
}
