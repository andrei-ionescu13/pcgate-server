import { Response } from 'express';
import { UseCaseErrors } from '../../../../useCaseErrors';
import { BaseController } from '../../../../baseController';
import { DecodedRequest } from '../../../../decodedRequest';
import { ChangeProductQuantityRequestDto } from './changeProductQuantityRequestDto';
import {
  ChangeProductQuantityErrors,
  ChangeProductQuantityUseCase,
} from './changeProductQuantityUseCase';
import * as z from 'zod';
import { zodRequestValidationError } from '../../../../zodErrors';

export class ChangeProductQuantityController extends BaseController {
  constructor(private useCase: ChangeProductQuantityUseCase) {
    super();
    this.useCase = useCase;
  }

  executeImpl = async (req: DecodedRequest, res: Response) => {
    const schema = z.object({
      userId: z.uuidv7(),
      currency: z.string().length(3),
      productId: z.uuidv7(),
      quantity: z.coerce.number(),
    });

    const validation = schema.safeParse({
      userId: req.user,
      currency: req.cookies?.currency,
      productId: req.body.productId,
      quantity: Number.parseInt(req.body?.quantity),
    });

    if (validation.error) {
      return this.forbidden(res, zodRequestValidationError(validation.error).message);
    }

    const dto: ChangeProductQuantityRequestDto = validation.data;
    try {
      const result = await this.useCase.execute(dto);

      if (result.isErr()) {
        const error = result.error;

        switch (error.constructor) {
          case UseCaseErrors.NotFound:
            return this.notFound(res, error.message);

          case ChangeProductQuantityErrors.ProductHascouponAppliedError:
            return this.forbidden(res, error.message);

          case ChangeProductQuantityErrors.ProductNotInCartError:
            return this.forbidden(res, error.message);

          case ChangeProductQuantityErrors.QuantityNotAllowedError:
            return this.forbidden(res, error.message);

          default:
            return this.fail(res, error);
        }
      }

      const cart = result.value;
      return this.ok(res, cart);
    } catch (error) {
      console.log(error);
      return this.fail(res, error);
    }
  };
}
