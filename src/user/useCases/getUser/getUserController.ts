import { Response } from 'express';
import { BaseController } from '../../../BaseController';
import { DecodedRequest } from '../../../DecodedRequest';
import { GetUserRequestDto } from './getUserRequestDto';
import { GetUserUseCase } from './getUserUseCase';
import { UseCaseErrors } from '../../../AppError';

export class GetUserController extends BaseController {
  constructor(private useCase: GetUserUseCase) {
    super();
    this.useCase = useCase;
  }

  executeImpl = async (req: DecodedRequest, res: Response) => {
    const dto: GetUserRequestDto = {
      userId: req.user,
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

      const user = result.value;
      return this.ok(res, user);
    } catch (error) {
      console.log(error);
      return this.fail(res, error);
    }
  };
}
