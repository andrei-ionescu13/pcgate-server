import { ObjectId } from 'mongodb';
import { Model } from 'mongoose';
import { Developer } from './model';

export interface DeveloperRepoI {
  searchDevelopers: any;
  listDevelopers: any;
  getDeveloperBySlug: (slug: string) => any;
}

export class DeveloperRepo implements DeveloperRepoI {
  constructor(private developerModel: Model<Developer>) {}
  searchDevelopers = (query) => {
    const { keyword = '', sortBy = 'createdAt', sortOrder = 'desc', page = 0, limit = 10 } = query;

    return this.developerModel
      .find({
        name: {
          $regex: keyword,
          $options: 'i',
        },
      })
      .sort({
        [sortBy]: sortOrder,
      })
      .skip(page * limit)
      .limit(limit)
      .exec();
  };

  getDeveloperBySlug = (slug: string) => this.developerModel.findOne({ slug }).lean();

  listDevelopers = () => this.developerModel.find({});
}
