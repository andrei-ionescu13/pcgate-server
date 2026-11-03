import { Request, Response } from 'express';
import { GetNewAccesTokenRequestDto } from './getNewAccesTokenRequestDto';
import { GetNewAccesTokenErrors, GetNewAccesTokenUseCase } from './getNewAccesTokenUseCase';
import { BaseController } from '../../../../baseController';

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

      if (result.isErr()) {
        const error = result.error;

        switch (error.constructor) {
          case GetNewAccesTokenErrors.RefreshTokenRequiredError:
            return this.forbidden(res, error.message);

          case GetNewAccesTokenErrors.InvalidRefreshTokenError:
            return this.unauthorized(res, error.message);

          default:
            return this.fail(res, error);
        }
      }

      const accessToken = result.value;
      res.cookie('accessToken', accessToken, {
        maxAge: 15 * 60 * 1000,
        httpOnly: true,
        secure: true,
        sameSite: isProd ? 'lax' : 'none',
        ...(isProd && { domain: 'everally.pro' }),
      });
      return this.ok(res, accessToken);
    } catch (error) {
      console.trace(error);
      return this.fail(res, error);
    }
  };
}
