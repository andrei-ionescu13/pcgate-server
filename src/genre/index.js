import { GenreDb } from './db.js';
import { GenreModel } from './model.js';
export { genreController } from './controller.js';
export { default as genreRoutes } from './routes.js';

export const genreDb = new GenreDb(GenreModel)
