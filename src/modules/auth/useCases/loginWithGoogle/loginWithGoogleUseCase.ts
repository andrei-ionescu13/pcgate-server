import { GoogleAuth } from 'google-auth-library';
import { LoginWithGoogleRequestDto } from './loginWithGoogleRequestDto';
import fetch from 'node-fetch';
import crypto from 'crypto';
import { Result } from '../../../../result';
import { UseCaseErrors } from '../../../../useCaseErrors';
import { UseCase } from '../../../../useCase';
import { GOOGLE_CLIENT_ID, GOOGLE_CLIENT_SECRET } from '../../../../constants';
import { AuthService } from '../../../../services/authService';
import { TokenCommandsRepoI } from '../../repo/token/commands';
import { UserCommandsRepoI } from '../../../user/repo/user/commands';
import { User } from '../../../user/domain/user';
import { UserStatus } from '../../../user/domain/userStatus';
import { Token } from '../../domain/token';
import { AssetUploader } from '../../../../assetUploader';

type Response = Result<
  { accessToken: string; refreshToken: string },
  UseCaseErrors.UnexpectedError
>;

export class LoginWithGoogleUseCase implements UseCase<LoginWithGoogleRequestDto, Response> {
  constructor(
    private userCommandsRepo: UserCommandsRepoI,
    private tokenCommandsRepo: TokenCommandsRepoI,
    private authService: AuthService,
    private assetUploader: AssetUploader,
  ) {}

  execute = async (request: LoginWithGoogleRequestDto): Promise<Response> => {
    const { code } = request;

    try {
      const tokenResponse = await fetch('https://oauth2.googleapis.com/token', {
        method: 'POST',
        body: JSON.stringify({
          client_id: GOOGLE_CLIENT_ID,
          client_secret: GOOGLE_CLIENT_SECRET,
          code,
          redirect_uri: 'postmessage',
          grant_type: 'authorization_code',
        }),
      });

      const tokenData = await tokenResponse.json();
      const { access_token } = tokenData;

      const profileResponse = await fetch('https://www.googleapis.com/oauth2/v1/userinfo', {
        headers: { Authorization: `Bearer ${access_token}` },
        method: 'GET',
      });
      const profileData = await profileResponse.json();
      const { email } = profileData;

      let user = await this.userCommandsRepo.getByEmail(email);

      if (!user) {
        const avatarOrError = await this.assetUploader.upload(
          `https://api.dicebear.com/9.x/bottts-neutral/svg?seed=${new Date().getTime()}`,
          'avatars',
        );
        if (avatarOrError.isErr()) {
          return Result.fail(new UseCaseErrors.DomainValidation(avatarOrError.error.message));
        }

        const avatar = avatarOrError.value;
        const status = UserStatus.reconstitute('active');
        const userOrError = User.create({
          authProvider: 'google',
          email,
          avatar,
          status,
          passwordHash: null,
        });
        if (userOrError.isErr()) {
          return Result.fail(new UseCaseErrors.DomainValidation(userOrError.error.message));
        }

        user = userOrError.value;
        await this.userCommandsRepo.save(user);
      }

      const dto = {
        _id: user._id,
        avatar: user.avatar,
        email: user.email.value,
      };
      const refreshToken = this.authService.generateRefreshToken(dto);
      const accessToken = this.authService.generateAccessToken(dto);
      const expiresAt = new Date();
      expiresAt.setDate(expiresAt.getDate() + 7);

      const tokenOrError = Token.create({
        user: user._id,
        value: refreshToken,
        expiresAt,
        type: 'refresh-token',
      });
      if (tokenOrError.isErr()) {
        return Result.fail(new UseCaseErrors.DomainValidation(tokenOrError.error.message));
      }

      const token = tokenOrError.value;
      await this.tokenCommandsRepo.save(token);

      return Result.ok({ accessToken, refreshToken });
    } catch (error) {
      console.trace(error);
      return Result.fail(new UseCaseErrors.UnexpectedError(error));
    }
  };
}
