import { Request, Response } from 'express';
import { BaseController } from '../../../../baseController';
import { CheckoutUseCase } from './checkoutUseCase';
import { DecodedRequest } from '../../../../decodedRequest';
import * as z from 'zod';
import { zodRequestValidationError } from '../../../../zodErrors';

const schema = z.object({
  userId: z.string(),
  currency: z.string().default('USD'),
});

export type CheckoutRequestDto = z.infer<typeof schema>;

export class CheckoutController extends BaseController {
  constructor(private useCase: CheckoutUseCase) {
    super();
    this.useCase = useCase;
  }

  executeImpl = async (req: DecodedRequest, res: Response) => {
    const validation = schema.safeParse({
      userId: req.user,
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
          default:
            return this.fail(res, error);
        }
      }
      const url = result.value;
      return this.ok(res, url);
    } catch (error) {
      console.trace(error);
      return this.fail(res, error);
    }
  };
}
