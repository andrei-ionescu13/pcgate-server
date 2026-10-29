import { Collection } from 'mongodb';
import { Review } from '../domain/review';
import { ReviewDoc } from '../model';
import { ReviewMapper } from '../reviewMapper';

export class ReviewCommandsRepoI {
  save: (review: Review) => Promise<void>;
  deleteReview: (id: string) => Promise<void>;
  listReviewsByProduct: (productId: string) => Promise<Review[]>;
}

export class ReviewCommandsRepo implements ReviewCommandsRepoI {
  constructor(private collection: Collection<ReviewDoc>) {}

  async save(review: Review) {
    const persistence = ReviewMapper.toPersistence(review);
    await this.collection.findOneAndUpdate(
      {
        _id: review._id,
      },
      { $set: persistence },
      { upsert: true },
    );
  }

  async deleteReview(id: string) {
    await this.collection.deleteOne({ _id: id });
  }

  async listReviewsByProduct(productId: string) {
    const docs = await this.collection.find({ product: productId }).toArray();
    return ReviewMapper.toDomainList(docs);
  }
}
