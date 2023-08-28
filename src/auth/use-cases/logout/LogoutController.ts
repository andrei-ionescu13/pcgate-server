import { Request, Response } from 'express';
import { BaseController } from '../../../BaseController';
import { LogoutRequestDto } from './LogoutRequestDto';
import { LogoutUseCase } from './LogoutUseCase';

export class LogoutController extends BaseController {
  constructor(private useCase: LogoutUseCase) {
    super();
    this.useCase = useCase;
  }

  executeImpl = async (req: Request, res: Response) => {
    try {
      res.clearCookie('accessToken');
      res.clearCookie('refreshToken');
      this.ok(res);
    } catch (error) {
      console.log(error);
      return this.fail(res, error);
    }
  };
}
