import { GenreRepo } from '../../GenreRepo';
import { GenreModel } from '../../model';
import { ListGenresController } from './ListGenresController';
import { ListGenresUseCase } from './ListGenresUseCase';

const genreRepo = new GenreRepo(GenreModel);
const listGenresUseCase = new ListGenresUseCase(genreRepo);
export const listGenresController = new ListGenresController(listGenresUseCase);
