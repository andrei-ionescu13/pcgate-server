import { Model } from 'mongoose';
import { Repo } from '../repo';
import { Genre } from './model';

export interface GenreRepoI extends Repo {
  listGenres: () => Promise<Genre[]>;
  getGenreBySlug: (slug: string) => Promise<Genre | null>;
}

export class GenreRepo implements GenreRepoI {
  constructor(private genreModel: Model<Genre>) {}

  exists = async (id: string) => !!this.genreModel.findById(id);
  listGenres = (): Promise<Genre[]> => this.genreModel.find({});
  getGenreBySlug = (slug: string): Promise<Genre | null> => this.genreModel.findOne({ slug });
}
