import { DealRepo } from '../../dealRepo';
import { DealModel } from '../../model';
import { ListDealsController } from './listDealsController';
import { ListDealsUseCase } from './listDealsUseCase';

const dealRepo = new DealRepo(DealModel);
const listDealsUseCase = new ListDealsUseCase(dealRepo);
export const listDealsController = new ListDealsController(listDealsUseCase);
