import { Request, Response } from 'express';
import { AppError } from '../../../AppError';
import { BaseController } from '../../../BaseController';
import { DecodedRequest } from '../../../DecodedRequest';
import { RevealKeyRequestDto } from './RevealKeyRequestDto';
import { RevealKeyUseCase } from './RevealKeyUseCase';

export class RevealKeyController extends BaseController {
  constructor(private useCase: RevealKeyUseCase) {
    super();
    this.useCase = useCase;
  }

  executeImpl = async (req: DecodedRequest, res: Response) => {
    const dto: RevealKeyRequestDto = {
      userId: req.user,
      productId: req.params.productId,
    };

    try {
      const result = await this.useCase.execute(dto);

      if (result.isLeft()) {
        const error = result.value;

        switch (error.constructor) {
          case AppError.NotFound:
            return this.notFound(res, error.getErrorValue().message);

          default:
            return this.fail(res, error);
        }
      }

      const keyValue = result.value.getValue();

      return this.ok(res, keyValue);
    } catch (error) {
      console.log(error);
      return this.fail(res, error);
    }
  };
}
