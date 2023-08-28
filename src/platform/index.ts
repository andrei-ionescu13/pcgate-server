//@ts-nocheck
import { PlatformRepo } from './PlatformRepo';
import { PlatformModel } from './model';
export { platformController } from './controller';
export { default as platformRoutes } from './routes';
export { platformServices } from './services';

export const platformDb = new PlatformRepo(PlatformModel);
