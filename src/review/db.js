import { ObjectId } from 'mongodb';

export class ReviewDb {
  ReviewModel;

  constructor(ReviewModel) {
    this.ReviewModel = ReviewModel;
  }

  createReview = (props) => this.ReviewModel.create(props);

  deleteReview = (id) => this.ReviewModel.remove({ _id: id });

  getReview = (id) => this.ReviewModel.findOne({ _id: id }).exec()

  listReviewsByProduct = (id) => this.ReviewModel.find({ product: id }).exec()

  findReviewByProductAndUser = (productId, userId) => this.ReviewModel.findOne({ user: userId, product: productId }).exec()

  searchReviews = (query) => {
    const { keyword = '', category, page = 0, limit = 12 } = query;

    return this.ReviewModel
      .find({
        title: {
          $regex: keyword,
          $options: 'i'
        },
        ...category && ({
          category
        }),
        status: 'published'
      })
      .sort({
        createdAt: 'desc'
      })
      .skip(page * limit)
      .limit(limit)
      .exec()
  }

  getReviewsCount = (query) => {
    const { category } = query;

    return this.ReviewModel
      .find({
        ...category && ({
          category
        }),
        status: 'published'
      })
      .count()
  }
}