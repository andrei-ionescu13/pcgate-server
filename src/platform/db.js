import { ObjectId } from 'mongodb';

export class PlatformDb {
  PlatformModel;

  constructor(PlatformModel) {
    this.PlatformModel = PlatformModel;
  }

  createPlatform = (props) => this.PlatformModel.create(props);

  getPlatform = (id) => this.PlatformModel.findOne({ _id: ObjectId(id) }).exec()

  deletePlatform = (id) => this.PlatformModel.remove({ _id: id });

  deleteMultiplePlatforms = (ids) => this.PlatformModel.deleteMany({ _id: { $in: ids } });

  listPlatforms = () => this.PlatformModel.find();

  updatePlatform = (id, props) => this.PlatformModel.findOneAndUpdate({ _id: ObjectId(id) }, { $set: props }, { new: true })

  searchPlatforms = (query) => {
    const { keyword = '', sortBy = 'createdAt', sortOrder = 'desc', page = 0, limit = 10 } = query;

    return this.PlatformModel
      .find({
        name: {
          $regex: keyword,
          $options: 'i'
        }
      })
      .sort({
        [sortBy]: sortOrder
      })
      .skip(page * limit)
      .limit(limit)
      .exec()
  }

  getPlatformsCount = (query) => {
    const { keyword = '' } = query;

    return this.PlatformModel
      .find({
        title: {
          $regex: keyword,
          $options: 'i'
        }
      })
      .count()
  }

  // duplicatePlatform = async (id) => {
  //   const article = await this.getPlatform(id);
  //   let { _id, ...articleProps } = article._doc;
  //   articleProps.status = 'draft';
  //   const newPlatform = await this.createPlatform(articleProps)
  //   return newPlatform
  // }
}