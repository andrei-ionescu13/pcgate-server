import { LogoutController } from './LogoutController';
import { LogoutUseCase } from './LogoutUseCase';

const logoutUseCase = new LogoutUseCase();
export const logoutController = new LogoutController(logoutUseCase);
