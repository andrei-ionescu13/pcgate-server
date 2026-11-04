import { UseCaseErrors } from '../../../../useCaseErrors';
import { Result } from '../../../../result';
import { UseCase } from '../../../../useCase';
import { DealDto } from '../../dealMapper';
import { DealQueriesRepoI } from '../../repo/queries';

type Response = Result<DealDto[], UseCaseErrors.UnexpectedError>;

export class ListDealsUseCase implements UseCase<void, Response> {
  constructor(private dealQueriesRepo: DealQueriesRepoI) {}

  execute = async (): Promise<Response> => {
    try {
      const products = await this.dealQueriesRepo.listDeals();
      return Result.ok(products);
    } catch (error) {
      console.trace(error);
      return Result.fail(new UseCaseErrors.UnexpectedError(error));
    }
  };
}
