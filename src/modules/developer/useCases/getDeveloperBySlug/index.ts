import { Mongo } from '../../../../mongo';
import { DeveloperQueriesRepo } from '../../repo/queries';
import { GetDeveloperBySlugController } from './getDeveloperBySlugController';
import { GetDeveloperBySlugUseCase } from './getDeveloperBySlugUseCase';

const developerQueriesRepo = new DeveloperQueriesRepo(Mongo.getCollection('developers'));
const getDeveloperBySlugUseCase = new GetDeveloperBySlugUseCase(developerQueriesRepo);
export const getDeveloperBySlugController = new GetDeveloperBySlugController(
  getDeveloperBySlugUseCase,
);
