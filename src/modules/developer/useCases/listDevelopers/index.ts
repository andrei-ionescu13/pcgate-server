import { DeveloperQueriesRepo } from '../../repo/queries';
import { ListDevelopersController } from './listDevelopersController';
import { ListDevelopersUseCase } from './listDevelopersUseCase';
import { Mongo } from '../../../mongo';

const developerQueriesRepo = new DeveloperQueriesRepo(Mongo.getCollection('developers'));
const listDevelopersUseCase = new ListDevelopersUseCase(developerQueriesRepo);
export const listDevelopersController = new ListDevelopersController(listDevelopersUseCase);
