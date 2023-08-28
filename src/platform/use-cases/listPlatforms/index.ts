import { PlatformModel } from '../../model';
import { PlatformRepo } from '../../PlatformRepo';
import { ListPlatformsController } from './ListPlatformsController';
import { ListPlatformsUseCase } from './ListPlatformsUseCase';

const platformRepo = new PlatformRepo(PlatformModel);
const listPlatformsUseCase = new ListPlatformsUseCase(platformRepo);
export const listPlatformsController = new ListPlatformsController(listPlatformsUseCase);
