import { Collection, ObjectId } from 'mongodb';
import { OperatingSystemDoc } from '../model';
import { OperatingSystemMapper } from '../operatingSystemMapper';

export interface OperatingSystemQueriesRepoI {
  listOperatingSystems: () => Promise<OperatingSystemDoc[]>;
}

export class OperatingSystemQueriesRepo implements OperatingSystemQueriesRepoI {
  constructor(private operatingSystemModel: Collection<OperatingSystemDoc>) {}

  async listOperatingSystems() {
    const docs = await this.operatingSystemModel.find({}).toArray();
    return OperatingSystemMapper.toDtoList(docs);
  }
}
