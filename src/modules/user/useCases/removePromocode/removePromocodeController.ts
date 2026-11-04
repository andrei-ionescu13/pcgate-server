import { Request, Response } from 'express';
import { BaseController } from '../../../../baseController';
import { DecodedRequest } from '../../../../decodedRequest';
import { RemovecouponUseCase } from './removePromocodeUseCase';
import * as z from 'zod';
import { zodRequestValidationError } from '../../../../zodErrors';

const schema = z.object({
  userId: z.uuidv7(),
});

export type RemovecouponRequestDto = z.infer<typeof schema>;

export class RemoveCouponController extends BaseController {
  constructor(private useCase: RemovecouponUseCase) {
    super();
    this.useCase = useCase;
  }

  executeImpl = async (req: DecodedRequest, res: Response) => {
    const validation = schema.safeParse({
      userId: req.user,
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
