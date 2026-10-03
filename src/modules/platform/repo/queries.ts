import { Collection } from 'mongodb';
import { PlatformDto, PlatformMapper } from '../platformMapper';
import { PlatformDoc } from '../model';

export interface PlatformQueriesRepoI {
  listPlatforms: () => Promise<PlatformDto[]>;
}

export class PlatformQueriesRepo implements PlatformQueriesRepoI {
  constructor(private collection: Collection<PlatformDoc>) {}

  async listPlatforms() {
    const docs = await this.collection.find({}).toArray();
    return PlatformMapper.toDtoList(docs);
  }
}
