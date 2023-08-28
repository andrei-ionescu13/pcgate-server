import { CurrencyRepo } from '../../CurrencyRepo';
import { CurrencyModel } from '../../model';
import { ListCurenciesController } from './ListCurenciesController';
import { ListCurenciesUseCase } from './ListCurenciesUseCase';

const currencyRepo = new CurrencyRepo(CurrencyModel);
const listCurenciesUseCase = new ListCurenciesUseCase(currencyRepo);
export const listCurenciesController = new ListCurenciesController(listCurenciesUseCase);
