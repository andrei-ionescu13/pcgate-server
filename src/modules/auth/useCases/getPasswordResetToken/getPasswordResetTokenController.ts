import { Request, Response } from 'express';
import { BaseController } from '../../../../BaseController';
import { GetPasswordResetTokenRequestDto } from './getPasswordResetTokenRequestDto';
import { GetPasswordResetTokenUseCase } from './getPasswordResetTokenUseCase';

export class GetPasswordResetTokenController extends BaseController {
  constructor(private useCase: GetPasswordResetTokenUseCase) {
    super();
    this.useCase = useCase;
  }

  executeImpl = async (req: Request, res: Response) => {
    const dto: GetPasswordResetTokenRequestDto = {
      email: req.body.email,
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

      return this.ok(res);
    } catch (error) {
      console.log(error);
      return this.fail(res, error);
    }
  };
}
