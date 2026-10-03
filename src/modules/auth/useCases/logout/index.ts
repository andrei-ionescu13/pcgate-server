import { LogoutController } from './logoutController';
import { LogoutUseCase } from './logoutUseCase';

const logoutUseCase = new LogoutUseCase();
export const logoutController = new LogoutController(logoutUseCase);
