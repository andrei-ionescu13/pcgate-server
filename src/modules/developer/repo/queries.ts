import { Collection, ObjectId } from 'mongodb';
import { DeveloperDoc } from '../model';
import { DeveloperDto, DeveloperMapper } from '../developerMapper';

export interface DeveloperQueriesRepoI {
  getDeveloperBySlug: (slug: string) => Promise<DeveloperDto | null>;
  listDevelopers: () => Promise<DeveloperDto[]>;
}

export class DeveloperQueriesRepo implements DeveloperQueriesRepoI {
  constructor(private developerModel: Collection<DeveloperDoc>) {}

  async getDeveloperBySlug(slug: string): Promise<DeveloperDto | null> {
    const doc = await this.developerModel.findOne({ slug });
    if (!doc) return null;

    return DeveloperMapper.toDto(doc);
  }

  async listDevelopers(): Promise<DeveloperDto[]> {
    const docs = await this.developerModel.find({}).toArray();
    return DeveloperMapper.toDtoList(docs);
  }
}
