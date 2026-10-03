import { Mongo } from '../../../../mongo';
import { CurrencyQeuriesRepo } from '../../repo/queries';
import { ListCurenciesController } from './listCurenciesController';
import { ListCurenciesUseCase } from './listCurenciesUseCase';

const currencyQeuriesRepo = new CurrencyQeuriesRepo(Mongo.getCollection('currencies'));
const listCurenciesUseCase = new ListCurenciesUseCase(currencyQeuriesRepo);
export const listCurenciesController = new ListCurenciesController(listCurenciesUseCase);
