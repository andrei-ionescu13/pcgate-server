import { AppError } from '../../../AppError';
import { UserRepo } from '../../../auth/UserRepo';
import { Either, Result, left, right } from '../../../Result';
import { UseCase } from '../../../use-case';
import { SearchUserOrdersRequestDto } from './SearchUserOrdersRequestDto';

const LIMIT = 12;

type Response = Either<AppError.UnexpectedError | AppError.NotFound, Result<any>>;

export class SearchUserOrdersUseCase implements UseCase<SearchUserOrdersRequestDto, Response> {
  constructor(private userRepo: UserRepo) {}

  execute = async (request: SearchUserOrdersRequestDto): Promise<Response> => {
    const { userId, ...query }: any = request;

    query.limit = LIMIT;

    try {
      const user = await this.userRepo.getUser(userId);
      const found = !!user;

      if (!found) {
        return left(new AppError.NotFound('User not found'));
      }

      const result = await this.userRepo.getUserOrders(user._id, query);

      return right(Result.ok<any>(result));
    } catch (error) {
      console.log(error);
      return left(new AppError.UnexpectedError(error));
    }
  };
}
