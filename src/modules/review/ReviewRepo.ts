export class ReviewRepo {
  constructor(private reviewModel: Model<Review>) {}

  createReview = (props) => this.reviewModel.create(props);

  deleteReview = (id) => this.reviewModel.deleteOne({ _id: id });

  getReview = (id) => {
    return this.reviewModel.findById(id);
  };

  searchReviews = (query) => {
    const { keyword = '', category, page = 0, limit = 12 } = query;

    return this.reviewModel
      .find({
        title: {
          $regex: keyword,
          $options: 'i',
        },
        ...(category && {
          category,
        }),
        status: 'published',
      })
      .sort({
        createdAt: 'desc',
      })
      .skip(page * limit)
      .limit(limit)
      .exec();
  };

  getReviewsCount = (query) => {
    const { category } = query;

    return this.reviewModel
      .find({
        ...(category && {
          category,
        }),
        status: 'published',
      })
      .count();
  };
}
