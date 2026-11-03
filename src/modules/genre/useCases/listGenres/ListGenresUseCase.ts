import { UseCaseErrors } from '../../../../useCaseErrors';
import { Result } from '../../../../result';
import { UseCase } from '../../../../use-case';
import { GenreDto } from '../../genreMapper';
import { GenreRepoI } from '../../GenreRepo';
import { ListGenresRequestDto } from './ListGenresRequestDto';

type Response = Result<GenreDto[], UseCaseErrors.UnexpectedError>;

export class ListGenresUseCase implements UseCase<ListGenresRequestDto, Response> {
  constructor(private genreRepo: GenreRepoI) {}

  execute = async (): Promise<Response> => {
    try {
      const genres = await this.genreRepo.listGenres();

      return Result.ok(genres);
    } catch (error) {
      console.trace(error);
      return Result.fail(new UseCaseErrors.UnexpectedError(error));
    }
  };
}
