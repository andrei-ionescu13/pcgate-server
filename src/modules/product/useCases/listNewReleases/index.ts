import { Mongo } from '../../../../mongo';
import { ProductQueriesRepo } from '../../repo/queries';
import { ListNewReleasesController } from './ListNewReleasesController';
import { ListNewReleasesUseCase } from './listNewReleasesUseCase';

const productQueriesRepo = new ProductQueriesRepo(Mongo.getCollection('products'));
const listNewReleasesUseCase = new ListNewReleasesUseCase(productQueriesRepo);
export const listNewReleasesController = new ListNewReleasesController(listNewReleasesUseCase);
