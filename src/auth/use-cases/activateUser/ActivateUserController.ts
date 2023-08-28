import { Request, Response } from 'express';
import { BaseController } from '../../../BaseController';
import { CLIENT_URL } from '../../../constants';
import { ActivateUserRequestDto } from './ActivateUserRequestDto';
import { ActivateUserUseCase } from './ActivateUserUseCase';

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

      if (result.isLeft()) {
        const error = result.value.getErrorValue();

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
