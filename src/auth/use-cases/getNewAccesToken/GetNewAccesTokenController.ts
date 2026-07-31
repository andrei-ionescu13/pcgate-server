import { Request, Response } from 'express';
import { BaseController } from '../../../BaseController';
import { GetNewAccesTokenRequestDto } from './GetNewAccesTokenRequestDto';
import { GetNewAccesTokenErrors, GetNewAccesTokenUseCase } from './GetNewAccesTokenUseCase';

const isProd = process.env.RAILWAY_ENVIRONMENT_NAME === 'production';

export class GetNewAccesTokenController extends BaseController {
  constructor(private useCase: GetNewAccesTokenUseCase) {
    super();
    this.useCase = useCase;
  }

  executeImpl = async (req: Request, res: Response) => {
    const dto: GetNewAccesTokenRequestDto = { refreshToken: req.cookies.refreshToken };

    try {
      const result = await this.useCase.execute(dto);

      if (result.isLeft()) {
        const error = result.value;

        switch (error.constructor) {
          case GetNewAccesTokenErrors.RefreshTokenRequiredError:
            return this.forbidden(res, error.getValue().message);

          case GetNewAccesTokenErrors.InvalidRefreshTokenError:
            return this.unauthorized(res, error.getValue().message);

          default:
            return this.fail(res, error);
        }
      }

      const accessToken = result.value.getValue();

      res.cookie('accessToken', accessToken, {
        maxAge: 15 * 60 * 1000,
        httpOnly: true,
        secure: isProd,
        sameSite: isProd ? 'lax' : 'none',
        ...(isProd && { domain: 'everally.pro' }),
      });
      return this.ok(res, accessToken);
    } catch (error) {
      console.log(error);
      return this.fail(res, error);
    }
  };
}
