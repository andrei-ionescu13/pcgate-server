import { Mongo } from '../../../../mongo';
import { CollectionQueriesRepo } from '../../repo/queries';
import { ListCollectionsController } from './ListCollectionsController';
import { ListCollectionsUseCase } from './ListCollectionsUseCase';

const collectionQueriesRepo = new CollectionQueriesRepo(Mongo.getCollection('collections'));
const listCollectionsUseCase = new ListCollectionsUseCase(collectionQueriesRepo);
export const listCollectionsController = new ListCollectionsController(listCollectionsUseCase);
