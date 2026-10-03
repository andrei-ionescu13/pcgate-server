import { Collection } from 'mongodb';
import { PublisherDto, PublisherMapper } from '../publisherMapper';
import { PublisherDoc } from '../model';

interface PublisherQueriesRepoI {
  listPublishers: () => Promise<PublisherDto[]>;
}

export class PublisherQueriesRepo implements PublisherQueriesRepoI {
  constructor(private publisherModel: Collection<PublisherDoc>) {}

  async listPublishers() {
    const docs = await this.publisherModel.find().toArray();
    return PublisherMapper.toDtoList(docs);
  }
}
