import { GoogleAuth } from "google-auth-library";
import { AppError } from "../../../AppError";
import { Either, Result, left, right } from "../../../Result";
import { UseCase } from "../../../use-case";
import { LoginWithGoogleRequestDto } from "./loginWithGoogleRequestDto";
import { GOOGLE_CLIENT_ID, GOOGLE_CLIENT_SECRET } from "../../../constants";
import fetch from 'node-fetch';
import { AuthService } from "../../../services/authService";
import { TokenRepo } from "../../TokenRepo";
import { UserRepo } from "../../UserRepo";
import crypto from 'crypto';

type Response = Either<AppError.UnexpectedError, Result<any>>;

export class LoginWithGoogleUseCase implements UseCase<LoginWithGoogleRequestDto, Response> {
  constructor(
    private userRepo: UserRepo,
    private tokenRepo: TokenRepo,
    private authService: AuthService,
  ) { }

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
        })
      });

      const tokenData = await tokenResponse.json()
      const { access_token } = tokenData;

      const profileResponse = await fetch('https://www.googleapis.com/oauth2/v1/userinfo', {
        headers: { Authorization: `Bearer ${access_token}` },
        method: 'GET'
      });
      const profileData = await profileResponse.json()
      const { email } = profileData;

      let user = await this.userRepo.findByEmail(email);

      if (!user) {
        user = await this.userRepo.create({
          authProvider: 'google',
          email,
          avatar: `https://api.dicebear.com/9.x/bottts-neutral/svg?seed=${(new Date()).getTime()}`,
          status: 'active'
        });
      }

      const refreshToken = this.authService.generateRefreshToken(user);
      const accessToken = this.authService.generateAccessToken(user);

      const expiresAt = new Date();

      expiresAt.setDate(expiresAt.getDate() + 7);

      await this.tokenRepo.create({
        user: user.id,
        token: refreshToken,
        expiresAt,
        type: 'refresh-token',
      });

      return right(Result.ok<any>({ accessToken, refreshToken }));
    } catch (error) {
      console.log(error);
      return left(new AppError.UnexpectedError(error));
    }
  }
}