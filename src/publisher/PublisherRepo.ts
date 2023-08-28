import { ObjectId } from 'mongodb';
import { Model } from 'mongoose';
import { Repo } from '../repo';
import { Publisher } from './model';

interface PublisherRepoI extends Repo {}

export class PublisherRepo implements PublisherRepoI {
  constructor(private publisherModel: Model<Publisher>) {}

  exists = async (id: string) => !!(await this.publisherModel.findById(id));

  listPublishers = () => this.publisherModel.find();
}
