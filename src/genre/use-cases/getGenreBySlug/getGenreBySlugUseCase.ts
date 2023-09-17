import { AppError } from '../../../AppError';
import { Either, Result, left, right } from '../../../Result';
import { UseCase } from '../../../use-case';
import { GenreRepoI } from '../../GenreRepo';
import { GetGenreBySlugRequestDto } from './getGenreBySlugRequestDto';

type Response = Either<AppError.UnexpectedError | AppError.NotFound, Result<any>>;

export class GetGenreBySlugUseCase implements UseCase<GetGenreBySlugRequestDto, Response> {
  constructor(private genreRepo: GenreRepoI) {}

  execute = async (request: GetGenreBySlugRequestDto): Promise<Response> => {
    const { slug } = request;

    try {
      const genre = await this.genreRepo.getGenreBySlug(slug);
      const found = !!genre;

      if (!found) {
        return left(new AppError.NotFound('Genre not found'));
      }

      return right(Result.ok(genre));
    } catch (error) {
      console.log(error);
      return left(new AppError.UnexpectedError(error));
    }
  };
}
