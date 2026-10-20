import { Response } from 'express';
import { UseCaseErrors } from '../../../../useCaseErrors';
import { BaseController } from '../../../../baseController';
import { DecodedRequest } from '../../../../decodedRequest';
import { RemoveProductFromCartUseCase } from './removeProductFromCartUseCase';
import { RemoveProductFromCartRequestDto } from './removeProductFromCartRequestDto';

export class RemoveProductFromCartController extends BaseController {
  constructor(private useCase: RemoveProductFromCartUseCase) {
    super();
    this.useCase = useCase;
  }

  executeImpl = async (req: DecodedRequest, res: Response) => {
    const dto: RemoveProductFromCartRequestDto = {
      itemId: req.body.itemId,
      userId: req.user,
      currency: req.cookies.currency,
    };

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
      console.log(error);
      return this.fail(res, error);
    }
  };
}
