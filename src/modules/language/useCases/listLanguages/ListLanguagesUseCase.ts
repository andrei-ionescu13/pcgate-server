import { UseCaseErrors } from '../../../../useCaseErrors';
import { Result } from '../../../../result';
import { UseCase } from '../../../../use-case';
import { LanguageDto } from '../../languageMapper';
import { LanguageQueriesRepoI } from '../../repo/queries';
import { ListLanguagesRequestDto } from './ListLanguagesRequestDto';

type Response = Result<LanguageDto[], UseCaseErrors.UnexpectedError>;

export class ListLanguagesUseCase implements UseCase<ListLanguagesRequestDto, Response> {
  constructor(private languageQueriesRepo: LanguageQueriesRepoI) {}

  execute = async (): Promise<Response> => {
    try {
      const languages = await this.languageQueriesRepo.listLanguages();
      return Result.ok(languages);
    } catch (error) {
      console.trace(error);
      return Result.fail(new UseCaseErrors.UnexpectedError(error));
    }
  };
}
