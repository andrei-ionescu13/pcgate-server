import { UseCaseErrors } from '../../../../useCaseErrors';
import { Result } from '../../../../result';
import { UseCase } from '../../../../use-case';
import { CurrencyDto } from '../../currencyMapper';
import { CurrencyQueriesRepoI } from '../../repo/queries';
import { ListCurenciesRequestDto } from './listCurenciesRequestDto';

type Response = Result<CurrencyDto[], UseCaseErrors.UnexpectedError>;

export class ListCurenciesUseCase implements UseCase<ListCurenciesRequestDto, Response> {
  constructor(private currencyQeuriesRepo: CurrencyQueriesRepoI) {}

  execute = async (): Promise<Response> => {
    try {
      const currencies = await this.currencyQeuriesRepo.listCurrencies();
      return Result.ok(currencies);
    } catch (error) {
      console.trace(error);
      return Result.fail(new UseCaseErrors.UnexpectedError(error));
    }
  };
}
