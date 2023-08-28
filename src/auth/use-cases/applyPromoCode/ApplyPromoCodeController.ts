import { Request, Response } from 'express';
import { BaseController } from '../../../BaseController';
import { DecodedRequest } from '../../../DecodedRequest';
import { ApplyPromoCodeRequestDto } from './ApplyPromoCodeRequestDto';
import { ApplyPromoCodeUseCase } from './ApplyPromoCodeUseCase';

export class ApplyPromoCodeController extends BaseController {
  constructor(private useCase: ApplyPromoCodeUseCase) {
    super();
    this.useCase = useCase;
  }

  executeImpl = async (req: DecodedRequest, res: Response) => {
    const dto: ApplyPromoCodeRequestDto = {
      code: req.body.code,
      userId: req.user,
    };

    try {
      const result = await this.useCase.execute(dto);

      if (result.isLeft()) {
        const error = result.value.getErrorValue();

        switch (error.constructor) {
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
