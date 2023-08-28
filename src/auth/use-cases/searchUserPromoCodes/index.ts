import { UserModel } from '../../model';
import { UserRepo } from '../../UserRepo';
import { SearchUserPromoCodesController } from './SearchUserPromoCodesController';
import { SearchUserPromoCodesUseCase } from './SearchUserPromoCodesUseCase';

const userRepo = new UserRepo(UserModel);
const searchUserPromoCodesUseCase = new SearchUserPromoCodesUseCase(userRepo);
export const searchUserPromoCodesController = new SearchUserPromoCodesController(
  searchUserPromoCodesUseCase,
);
