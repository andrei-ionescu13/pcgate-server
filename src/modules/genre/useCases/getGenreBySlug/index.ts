import { Mongo } from '../../../../mongo';
import { GenreRepo } from '../../GenreRepo';
import { GenreQueriesRepo } from '../../repo/queries';
import { GetGenreBySlugController } from './getGenreBySlugController';
import { GetGenreBySlugUseCase } from './getGenreBySlugUseCase';

const genreQueriesRepo = new GenreQueriesRepo(Mongo.getCollection('genres'));
const getGenreBySlugUseCase = new GetGenreBySlugUseCase(genreQueriesRepo);
export const getGenreBySlugController = new GetGenreBySlugController(getGenreBySlugUseCase);
