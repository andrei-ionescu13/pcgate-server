import { UseCaseErrors } from '../../../../useCaseErrors';
import { Result } from '../../../../result';
import { UseCase } from '../../../../useCase';
import { GenreDto } from '../../genreMapper';
import { ListGenresRequestDto } from './ListGenresRequestDto';
import { GenreQueriesRepoI } from '../../repo/queries';

type Response = Result<GenreDto[], UseCaseErrors.UnexpectedError>;

export class ListGenresUseCase implements UseCase<ListGenresRequestDto, Response> {
  constructor(private genreQueriesRepo: GenreQueriesRepoI) {}

  execute = async (): Promise<Response> => {
    try {
      const genres = await this.genreQueriesRepo.listGenres();
      return Result.ok(genres);
    } catch (error) {
      console.trace(error);
      return Result.fail(new UseCaseErrors.UnexpectedError(error));
    }
  };
}
