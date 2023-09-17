import { AppError } from '../../../AppError';
import { Currency } from '../../../currency/model';
import { Either, left, Result, right } from '../../../Result';
import { UseCase } from '../../../use-case';
import { LanguageRepoI } from '../../LanguageRepo';
import { Language } from '../../model';
import { ListLanguagesRequestDto } from './ListLanguagesRequestDto';

type Response = Either<AppError.UnexpectedError, Result<Language[]>>;

export class ListLanguagesUseCase implements UseCase<ListLanguagesRequestDto, Response> {
  constructor(private languageRepo: LanguageRepoI) {}

  execute = async (): Promise<Response> => {
    try {
      const languages = await this.languageRepo.listLanguages();

      return right(Result.ok<Language[]>(languages));
    } catch (error) {
      console.log(error);
      return left(new AppError.UnexpectedError(error));
    }
  };
}
