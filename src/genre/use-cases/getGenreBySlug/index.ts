import { GenreRepo } from '../../GenreRepo';
import { GenreModel } from '../../model';
import { GetGenreBySlugController } from './getGenreBySlugController';
import { GetGenreBySlugUseCase } from './getGenreBySlugUseCase';

const genreRepo = new GenreRepo(GenreModel);
const getGenreBySlugUseCase = new GetGenreBySlugUseCase(genreRepo);
export const getGenreBySlugController = new GetGenreBySlugController(getGenreBySlugUseCase);
