import { Response } from 'express';
import { UseCaseErrors } from '../../../../useCaseErrors';
import { BaseController } from '../../../../baseController';
import { DecodedRequest } from '../../../../decodedRequest';
import { RemoveProductFromCartUseCase } from './removeProductFromCartUseCase';
import { RemoveProductFromCartRequestDto } from './removeProductFromCartRequestDto';
import { zodRequestValidationError } from '../../../../zodErrors';
import * as z from 'zod';

export class RemoveProductFromCartController extends BaseController {
  constructor(private useCase: RemoveProductFromCartUseCase) {
    super();
    this.useCase = useCase;
  }

  executeImpl = async (req: DecodedRequest, res: Response) => {
    const schema = z.object({
      itemId: z.uuidv7(),
      userId: z.uuidv7(),
      currency: z.string().length(3).optional(),
    });

    const validation = schema.safeParse({
      itemId: req.body.itemId,
      userId: req.user,
      currency: req.cookies.currency,
    });

    if (validation.error) {
      return this.forbidden(res, zodRequestValidationError(validation.error).message);
    }

    const dto: RemoveProductFromCartRequestDto = validation.data;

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

      const cart = result.value;
      return this.ok(res, cart);
    } catch (error) {
      console.trace(error);
      return this.fail(res, error);
    }
  };
}
