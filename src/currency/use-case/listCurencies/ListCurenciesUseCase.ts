import { AppError } from '../../../AppError';
import { Either, left, Result, right } from '../../../Result';
import { UseCase } from '../../../use-case';
import { CurrencyRepoI } from '../../CurrencyRepo';
import { Currency } from '../../model';
import { ListCurenciesRequestDto } from './ListCurenciesRequestDto';

type Response = Either<AppError.UnexpectedError, Result<Currency[]>>;

export class ListCurenciesUseCase implements UseCase<ListCurenciesRequestDto, Response> {
  constructor(private currencyRepo: CurrencyRepoI) {}

  execute = async (): Promise<Response> => {
    try {
      const currencies = await this.currencyRepo.listCurrencies();

      return right(Result.ok<Currency[]>(currencies));
    } catch (error) {
      console.log(error);
      return left(new AppError.UnexpectedError(error));
    }
  };
}
