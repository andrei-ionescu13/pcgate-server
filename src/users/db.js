import { ObjectId } from 'mongodb';

export class UserDb {
  UserModel;

  constructor(UserModel) {
    this.UserModel = UserModel;
  }

  getUser = (id) => this.UserModel.findOne({ _id: ObjectId(id) }).exec()

  // deleteUser = (id) => this.UserModel.remove({ _id: id });

  // deleteMultipleUsers = (ids) => this.UserModel.deleteMany({ _id: { $in: ids } });

  createUser = (props) => this.UserModel.create(props);

  updateUser = (id, props) => this.UserModel.findOneAndUpdate({ _id: ObjectId(id) }, { $set: props }, { new: true })

  addReview = (id, review) => this.UserModel.findOneAndUpdate(
    { _id: id },
    {
      $push: {
        reviews: review
      },
    },
    {
      new: true
    })
    .exec()

  deleteReview = (id, review) => this.UserModel.findOneAndUpdate(
    { _id: id },
    {
      $pull: {
        reviews: review._id
      },
    },
    {
      new: true
    })
    .exec()

  searchUsers = (query) => {
    const { keyword = '', sortBy = 'createdAt', sortOrder = 'desc', status, page = 0, limit = 10 } = query;

    return this.UserModel
      .find({
        email: {
          $regex: keyword,
          $options: 'i'
        },
        ...status && ({
          status
        }),
      })
      .sort({
        [sortBy]: sortOrder
      })
      .skip(page * limit)
      .limit(limit)
      .exec()
  }

  getUsersCount = (query) => {
    const { keyword = '', status } = query;

    return this.UserModel
      .find({
        email: {
          $regex: keyword,
          $options: 'i'
        },
        ...status && ({
          status
        }),
      })
      .count()
  }
}