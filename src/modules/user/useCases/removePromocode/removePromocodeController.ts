import { Request, Response } from 'express';
import { BaseController } from '../../../../baseController';
import { DecodedRequest } from '../../../../decodedRequest';
import { RemovecouponUseCase } from './RemovePromocodeUseCase';
import { RemovecouponRequestDto } from './RemovePromocodeRequestDto';

export class RemoveCouponController extends BaseController {
  constructor(private useCase: RemovecouponUseCase) {
    super();
    this.useCase = useCase;
  }

  executeImpl = async (req: DecodedRequest, res: Response) => {
    const dto: RemovecouponRequestDto = {
      userId: req.user,
    };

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
