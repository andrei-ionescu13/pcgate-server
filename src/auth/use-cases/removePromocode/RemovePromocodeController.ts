import { Request, Response } from 'express';
import { BaseController } from '../../../BaseController';
import { DecodedRequest } from '../../../DecodedRequest';
import { RemovePromocodeRequestDto } from './RemovePromocodeRequestDto';
import { RemovePromocodeUseCase } from './RemovePromocodeUseCase';

export class RemovePromocodeController extends BaseController {
  constructor(private useCase: RemovePromocodeUseCase) {
    super();
    this.useCase = useCase;
  }

  executeImpl = async (req: DecodedRequest, res: Response) => {
    const dto: RemovePromocodeRequestDto = {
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
