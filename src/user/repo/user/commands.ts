import { Collection } from 'mongodb';
import { User } from '../../domain/user';
import { UserDoc } from '../../model';
import { UserMapper } from '../../userMapper';

export interface UserCommandsRepoI {
  getUser: (id: string) => Promise<User | null>;
  save: (user: User) => Promise<void>;
  getByEmail: (email: string) => Promise<User | null>;
  deleteReview: (id: string, reviewId: string) => Promise<void>;
}

export class UserCommandsRepo implements UserCommandsRepoI {
  constructor(private collection: Collection<UserDoc>) {}

  async save(user: User) {
    const persistence = UserMapper.topersistence(user);
    await this.collection.updateOne({ _id: user._id }, { $set: persistence }, { upsert: true });
  }

  async getUser(id: string) {
    const pipeline = [
      {
        $match: {
          _id: id,
        },
      },
      {
        $addFields: {
          wishlist: '$wishlist.product',
        },
      },
      {
        $addFields: {
          avatar: {
            $cond: [{ $gt: ['$avatar.url', null] }, '$avatar.url', '$avatar'],
          },
        },
      },
      {
        $project: {
          avatar: 1,
          cart: 1,
          email: 1,
          wishlist: 1,
        },
      },
    ];
    const doc = await this.collection.aggregate<UserDoc>(pipeline).next();
    if (!doc) return null;

    return UserMapper.toDomain(doc);
  }

  async getByEmail(email: string) {
    const doc = await this.collection.findOne({ email });
    if (!doc) return null;

    return UserMapper.toDomain(doc);
  }

  async deleteReview(id: string, reviewId: string) {
    await this.collection.findOneAndUpdate(
      { _id: id },
      {
        $pull: {
          reviews: reviewId,
        },
      },
    );
  }
}
