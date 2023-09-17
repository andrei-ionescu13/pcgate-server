import { DeveloperRepo } from '../../developerRepo';
import { DeveloperModel } from '../../model';
import { GetDeveloperBySlugController } from './getDeveloperBySlugController';
import { GetDeveloperBySlugUseCase } from './getDeveloperBySlugUseCase';

const developerRepo = new DeveloperRepo(DeveloperModel);
const getDeveloperBySlugUseCase = new GetDeveloperBySlugUseCase(developerRepo);
export const getDeveloperBySlugController = new GetDeveloperBySlugController(
  getDeveloperBySlugUseCase,
);
