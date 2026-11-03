import { UseCaseErrors } from '../../../../useCaseErrors';
import { Result } from '../../../../result';
import { UseCase } from '../../../../use-case';
import { DealDto } from '../../dealMapper';
import { DealQueriesRepoI } from '../../repo/queries';
import { ListDealsRequestDto } from './listDealsRequestDto';

type Response = Result<DealDto[], UseCaseErrors.UnexpectedError>;

export class ListDealsUseCase implements UseCase<ListDealsRequestDto, Response> {
  constructor(private dealQueriesRepo: DealQueriesRepoI) {}

  execute = async (request: ListDealsRequestDto): Promise<Response> => {
    try {
      const products = await this.dealQueriesRepo.listDeals();
      return Result.ok(products);
    } catch (error) {
      console.trace(error);
      return Result.fail(new UseCaseErrors.UnexpectedError(error));
    }
  };
}
