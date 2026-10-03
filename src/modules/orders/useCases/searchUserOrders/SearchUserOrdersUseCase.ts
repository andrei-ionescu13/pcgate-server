import { UseCaseErrors } from '../../../../AppError';
import { UserRepo } from '../../../../user/UserRepo';
import { Result } from '../../../../Result';
import { UseCase } from '../../../../use-case';
import { OrderDto } from '../../orderMapper';
import { SearchUserOrdersRequestDto } from './SearchUserOrdersRequestDto';
import { UserQueriesRepoI } from '../../../../user/repo/user/queries';
import { OrderQueriesRepoI } from '../../repo/queries';

const LIMIT = 12;

type Response = Result<
  { orders: OrderDto[]; count: number },
  UseCaseErrors.UnexpectedError | UseCaseErrors.NotFound
>;

export class SearchUserOrdersUseCase implements UseCase<SearchUserOrdersRequestDto, Response> {
  constructor(
    private userQueriesRepo: UserQueriesRepoI,
    private orderQueriesRepo: OrderQueriesRepoI,
  ) {}

  execute = async (request: SearchUserOrdersRequestDto): Promise<Response> => {
    const { userId, ...query }: any = request;
    query.limit = LIMIT;

    try {
      const user = await this.userQueriesRepo.getUser(userId);
      if (!user) {
        return Result.fail(new UseCaseErrors.NotFound('User not found'));
      }

      const result = await this.orderQueriesRepo.searchUserOrders(user._id, query);
      return Result.ok(result);
    } catch (error) {
      console.log(error);
      return Result.fail(new UseCaseErrors.UnexpectedError(error));
    }
  };
}
