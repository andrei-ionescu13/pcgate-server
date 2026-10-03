import { Mongo } from '../../../mongo';
import { PlatformQueriesRepo } from '../../repo/queries';
import { ListPlatformsController } from './ListPlatformsController';
import { ListPlatformsUseCase } from './ListPlatformsUseCase';

const platformQueriesRepo = new PlatformQueriesRepo(Mongo.getCollection('platforms'));
const listPlatformsUseCase = new ListPlatformsUseCase(platformQueriesRepo);
export const listPlatformsController = new ListPlatformsController(listPlatformsUseCase);
