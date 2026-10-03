import { UseCaseErrors } from '../../../../AppError';
import { Result } from '../../../../Result';
import { UseCase } from '../../../../use-case';
import { CurrencyDto } from '../../currencyMapper';
import { CurrencyQeuriesRepoI } from '../../repo/queries';
import { ListCurenciesRequestDto } from './listCurenciesRequestDto';

type Response = Result<CurrencyDto[], UseCaseErrors.UnexpectedError>;

export class ListCurenciesUseCase implements UseCase<ListCurenciesRequestDto, Response> {
  constructor(private currencyQeuriesRepo: CurrencyQeuriesRepoI) {}

  execute = async (): Promise<Response> => {
    try {
      const currencies = await this.currencyQeuriesRepo.listCurrencies();
      return Result.ok(currencies);
    } catch (error) {
      console.log(error);
      return Result.fail(new UseCaseErrors.UnexpectedError(error));
    }
  };
}
