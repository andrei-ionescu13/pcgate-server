import { Request, Response } from 'express';
import { BaseController } from '../../../../baseController';
import { DecodedRequest } from '../../../../decodedRequest';
import { ApplyCouponErrors, ApplycouponUseCase } from './applyPromoCodeUseCase';
import { ApplycouponRequestDto } from './applyPromoCodeRequestDto';
import { UseCaseErrors } from '../../../../useCaseErrors';

export class ApplycouponController extends BaseController {
  constructor(private useCase: ApplycouponUseCase) {
    super();
    this.useCase = useCase;
  }

  executeImpl = async (req: DecodedRequest, res: Response) => {
    const dto: ApplycouponRequestDto = {
      code: req.body.code,
      userId: req.user,
    };

    try {
      const result = await this.useCase.execute(dto);

      if (result.isErr()) {
        const error = result.error;

        switch (error.constructor) {
          case ApplyCouponErrors.CouponAlreadyApplied:
            return this.forbidden(res, error.message);

          case ApplyCouponErrors.CouponExpired:
            return this.forbidden(res, error.message);

          case ApplyCouponErrors.CouponAlreadyUsed:
            return this.forbidden(res, error.message);

          case UseCaseErrors.NotFound:
            return this.notFound(res, error.message);

          default:
            return this.fail(res, error);
        }
      }

      const cart = result.value.getValue();

      return this.ok(res, cart);
    } catch (error) {
      console.log(error);
      return this.fail(res, error);
    }
  };
}
