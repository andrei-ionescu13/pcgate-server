import { Mongo } from '../../../../mongo';
import { CollectionQueriesRepo } from '../../repo/queries';
import { GetCollectionController } from './GetCollectionController';
import { GetCollectionUseCase } from './GetCollectionUseCase';

const collectionQueriesRepo = new CollectionQueriesRepo(Mongo.getCollection('collections'));
const getCollectionUseCase = new GetCollectionUseCase(collectionQueriesRepo);
export const getCollectionController = new GetCollectionController(getCollectionUseCase);
