import { UseCaseErrors } from '../../../../useCaseErrors';
import { Result } from '../../../../result';
import { UseCase } from '../../../../use-case';
import { GenreDto } from '../../genreMapper';
import { GenreRepoI } from '../../GenreRepo';
import { GetGenreBySlugRequestDto } from './getGenreBySlugRequestDto';

type Response = Result<GenreDto, UseCaseErrors.UnexpectedError | UseCaseErrors.NotFound>;

export class GetGenreBySlugUseCase implements UseCase<GetGenreBySlugRequestDto, Response> {
  constructor(private genreRepo: GenreRepoI) {}

  execute = async (request: GetGenreBySlugRequestDto): Promise<Response> => {
    const { slug } = request;

    try {
      const genre = await this.genreRepo.getGenreBySlug(slug);
      if (!genre) {
        return Result.fail(new UseCaseErrors.NotFound('Genre not found'));
      }

      return Result.ok(genre);
    } catch (error) {
      console.trace(error);
      return Result.fail(new UseCaseErrors.UnexpectedError(error));
    }
  };
}
