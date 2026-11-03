import { UseCaseErrors } from '../../../../useCaseErrors';
import { Result } from '../../../../result';
import { UseCase } from '../../../../use-case';
import { DealDto } from '../../dealMapper';
import { DealQueriesRepoI } from '../../repo/queries';
import { GetDealRequestDto } from './getDealRequestDto';

type Response = Result<DealDto, UseCaseErrors.UnexpectedError | UseCaseErrors.NotFound>;

export class GetDealUseCase implements UseCase<GetDealRequestDto, Response> {
  constructor(private dealQueriesRepo: DealQueriesRepoI) {}

  execute = async (request: GetDealRequestDto): Promise<Response> => {
    const { slug } = request;

    try {
      const deal = await this.dealQueriesRepo.getDealBySlug(slug);
      const found = !!deal;

      if (!found) {
        return Result.fail(new UseCaseErrors.NotFound('Deal not found'));
      }

      return Result.ok(deal);
    } catch (error) {
      console.trace(error);
      return Result.fail(new UseCaseErrors.UnexpectedError(error));
    }
  };
}
