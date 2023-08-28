import { AppError } from '../../../AppError';
import { Either, left, Result, right } from '../../../Result';
import { UseCase } from '../../../use-case';
import { GenreRepoI } from '../../GenreRepo';
import { Genre } from '../../model';
import { ListGenresRequestDto } from './ListGenresRequestDto';

type Response = Either<AppError.UnexpectedError, Result<Genre[]>>;

export class ListGenresUseCase implements UseCase<ListGenresRequestDto, Response> {
  constructor(private genreRepo: GenreRepoI) {}

  execute = async (): Promise<Response> => {
    try {
      const genres = await this.genreRepo.listGenres();

      return right(Result.ok<Genre[]>(genres));
    } catch (error) {
      console.log(error);
      return left(new AppError.UnexpectedError(error));
    }
  };
}
