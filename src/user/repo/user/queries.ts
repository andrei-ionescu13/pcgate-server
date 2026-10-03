import { Collection } from 'mongodb';
import { UserDoc } from '../../model';
import { UserDto, UserMapper } from '../../userMapper';
import { LibraryItemDto, LibraryItemMapper } from '../../libraryItemMapper';
import { ProductDto, ProductMapper } from '../../../modules/product/productMapper';

export interface UserQueriesRepoI {
  getUser: (id: string) => Promise<UserDto | null>;
  getByEmail: (email: string) => Promise<UserDto | null>;
  searchLibrary: (id: string, query: any) => Promise<{ items: LibraryItemDto[]; count: number }>;
  listWishlistProducts: (id: string) => Promise<ProductDto[]>;
}

export class UserQueriesRepo implements UserQueriesRepoI {
  constructor(private collection: Collection<UserDoc>) {}

  async getUser(id: string) {
    const doc = await this.collection.findOne({ _id: id });
    if (!doc) return null;

    return UserMapper.toDto(doc);
  }

  async getByEmail(email: string) {
    const doc = await this.collection.findOne({ email });
    if (!doc) return null;

    return UserMapper.toDto(doc);
  }

  async searchLibrary(id, query) {
    let { keyword = '', page = 1, limit, sortBy = 'createdAt' } = query;

    const mappedSortBy = {
      createdAt: {
        key: 'createdAt',
        order: -1,
      },
      productTitle: {
        key: 'product.title',
        order: 1,
      },
    };

    const sortByKey = mappedSortBy[sortBy].key;
    const sortByOrder = mappedSortBy[sortBy].order;

    const [result] = await this.collection
      .aggregate([
        {
          $match: {
            _id: id,
          },
        },
        { $unwind: '$library' },
        { $replaceRoot: { newRoot: '$library' } },
        {
          $lookup: {
            from: 'keys',
            localField: 'key',
            foreignField: '_id',
            as: 'key',
          },
        },
        {
          $addFields: {
            key: {
              $arrayElemAt: ['$key', 0],
            },
          },
        },
        {
          $match: {
            'product.title': {
              $regex: keyword,
              $options: 'i',
            },
          },
        },
        { $sort: { [sortByKey]: sortByOrder } },
        {
          $facet: {
            items: [{ $skip: (page - 1) * limit }, { $limit: limit }],
            count: [{ $count: 'count' }],
          },
        },
        {
          $addFields: {
            count: { $ifNull: [{ $arrayElemAt: ['$count.count', 0] }, 0] },
          },
        },
      ])
      .toArray();

    return {
      items: LibraryItemMapper.toDtoList(result.items),
      count: result.count,
    };
  }

  listWishlistProducts = async (id) => {
    const docs = await this.collection
      .aggregate([
        {
          $match: {
            _id: id,
          },
        },
        { $unwind: '$wishlist' },
        { $replaceRoot: { newRoot: '$wishlist' } },
        {
          $lookup: {
            from: 'products',
            localField: 'product',
            foreignField: '_id',
            as: 'product',
          },
        },
        {
          $addFields: {
            product: {
              $arrayElemAt: ['$product', 0],
            },
          },
        },
        { $replaceRoot: { newRoot: '$product' } },

        {
          $lookup: {
            from: 'platforms',
            localField: 'platform',
            foreignField: '_id',
            as: 'platform',
          },
        },
        {
          $addFields: {
            platform: {
              $arrayElemAt: ['$platform', 0],
            },
          },
        },
      ])
      .toArray();

    return ProductMapper.toDtoList(docs);
  };
}
