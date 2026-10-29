import { Mongo } from '../../../../mongo';
import { DealQueriesRepo } from '../../repo/queries';
import { ListDealsController } from './listDealsController';
import { ListDealsUseCase } from './listDealsUseCase';

const dealQueriesRepo = new DealQueriesRepo(Mongo.getCollection('deals'));
const listDealsUseCase = new ListDealsUseCase(dealQueriesRepo);
export const listDealsController = new ListDealsController(listDealsUseCase);
