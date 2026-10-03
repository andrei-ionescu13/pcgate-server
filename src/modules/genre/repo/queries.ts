import { Collection } from 'mongodb';
import { GenreDto, GenreMapper } from '../genreMapper';
import { GenreDoc } from '../model';

export interface GenreQueriesRepoI {
  listGenres: () => Promise<GenreDto[]>;
  getGenreBySlug: (slug: string) => Promise<GenreDto | null>;
}

export class GenreQueriesRepo implements GenreQueriesRepoI {
  constructor(private genreModel: Collection<GenreDoc>) {}

  async listGenres(): Promise<GenreDto[]> {
    const docs = await this.genreModel.find({}).toArray();
    return GenreMapper.toDtoList(docs);
  }

  async getGenreBySlug(slug: string): Promise<GenreDto | null> {
    const doc = await this.genreModel.findOne({ slug });
    if (!doc) return null;

    return GenreMapper.toDto(doc);
  }
}
