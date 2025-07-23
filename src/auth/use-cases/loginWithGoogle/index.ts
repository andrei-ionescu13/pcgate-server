import { AuthService } from "../../../services/authService";
import { UserModel, TokenModel } from "../../model";
import { TokenRepo } from "../../TokenRepo";
import { UserRepo } from "../../UserRepo";
import { LoginWithGoogleController } from "./loginWithGoogleController";
import { LoginWithGoogleUseCase } from "./loginWithGoogleUseCase";

const userRepo = new UserRepo(UserModel);
const tokenRepo = new TokenRepo(TokenModel);

const authService = new AuthService();
const loginWithGoogleUseCase = new LoginWithGoogleUseCase(userRepo, tokenRepo, authService);
export const loginWithGoogleController = new LoginWithGoogleController(loginWithGoogleUseCase);