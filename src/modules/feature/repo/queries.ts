import { FeatureDto, FeatureMapper } from '../featureMapper';
import { Collection } from 'mongodb';
import { FeatureDoc } from '../model';

export interface FeatureQeuriesRepoI {
  listFeatures: () => Promise<FeatureDto[]>;
  getFeatureBySlug: (id: string) => Promise<FeatureDto | null>;
}

export class FeatureQeuriesRepo implements FeatureQeuriesRepoI {
  constructor(private collection: Collection<FeatureDoc>) {}

  async listFeatures() {
    const docs = await this.collection.find({}).toArray();
    return FeatureMapper.toDtoList(docs);
  }

  async getFeatureBySlug(slug: string) {
    const doc = await this.collection.findOne({ slug });
    if (!doc) return null;

    return FeatureMapper.toDto(doc);
  }
}
