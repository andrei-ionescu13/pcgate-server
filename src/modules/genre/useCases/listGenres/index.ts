import { Mongo } from '../../../../mongo';
import { GenreRepo } from '../../GenreRepo';
import { GenreQueriesRepo } from '../../repo/queries';
import { ListGenresController } from './ListGenresController';
import { ListGenresUseCase } from './ListGenresUseCase';

const genreQueriesRepo = new GenreQueriesRepo(Mongo.getCollection('genres'));
const listGenresUseCase = new ListGenresUseCase(genreQueriesRepo);
export const listGenresController = new ListGenresController(listGenresUseCase);
