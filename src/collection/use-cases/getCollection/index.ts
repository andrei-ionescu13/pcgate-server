import { CollectionRepo } from '../../CollectionRepo';
import { CollectionModel } from '../../model';
import { GetCollectionController } from './GetCollectionController';
import { GetCollectionUseCase } from './GetCollectionUseCase';

const collectionRepo = new CollectionRepo(CollectionModel);
const getCollectionUseCase = new GetCollectionUseCase(collectionRepo);
export const getCollectionController = new GetCollectionController(getCollectionUseCase);
