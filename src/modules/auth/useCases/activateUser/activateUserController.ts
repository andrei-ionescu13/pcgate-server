import { Request, Response } from 'express';
import { ActivateUserRequestDto } from './activateUserRequestDto';
import { ActivateUserUseCase } from './activateUserUseCase';
import { BaseController } from '../../../../baseController';
import { CLIENT_URL } from '../../../../constants';

export class ActivateUserController extends BaseController {
  constructor(private useCase: ActivateUserUseCase) {
    super();
    this.useCase = useCase;
  }

  executeImpl = async (req: Request, res: Response) => {
    const query = req.query;
    const dto: ActivateUserRequestDto = {
      token: query.token as string,
      userId: query.userId as string,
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

      res.redirect(`${CLIENT_URL}/login`);
    } catch (error) {
      console.log(error);
      return this.fail(res, error);
    }
  };
}
