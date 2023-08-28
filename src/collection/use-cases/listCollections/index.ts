import { CollectionRepo } from '../../CollectionRepo';
import { CollectionModel } from '../../model';
import { ListCollectionsController } from './ListCollectionsController';
import { ListCollectionsUseCase } from './ListCollectionsUseCase';

const collectionRepo = new CollectionRepo(CollectionModel);
const listCollectionsUseCase = new ListCollectionsUseCase(collectionRepo);
export const listCollectionsController = new ListCollectionsController(listCollectionsUseCase);
