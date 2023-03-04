import { ObjectId } from 'mongodb';

export class PublisherDb {
  PublisherModel;

  constructor(PublisherModel) {
    this.PublisherModel = PublisherModel;
  }

  createPublisher = (props) => this.PublisherModel.create(props);

  getPublisher = (id) => this.PublisherModel.findOne({ _id: ObjectId(id) }).exec()

  deletePublisher = (id) => this.PublisherModel.remove({ _id: id });

  deleteMultiplePublishers = (ids) => this.PublisherModel.deleteMany({ _id: { $in: ids } });

  listPublishers = () => this.PublisherModel.find();

  updatePublisher = (id, props) => this.PublisherModel.findOneAndUpdate({ _id: ObjectId(id) }, { $set: props }, { new: true })

  searchPublishers = (query) => {
    const { keyword = '', sortBy = 'createdAt', sortOrder = 'desc', page = 0, limit = 10 } = query;

    return this.PublisherModel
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

  getPublishersCount = (query) => {
    const { keyword = '' } = query;

    return this.PublisherModel
      .find({
        title: {
          $regex: keyword,
          $options: 'i'
        }
      })
      .count()
  }

  // duplicatePublisher = async (id) => {
  //   const article = await this.getPublisher(id);
  //   let { _id, ...articleProps } = article._doc;
  //   articleProps.status = 'draft';
  //   const newPublisher = await this.createPublisher(articleProps)
  //   return newPublisher
  // }
}