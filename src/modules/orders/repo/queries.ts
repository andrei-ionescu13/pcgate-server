import { Collection, ObjectId } from 'mongodb';
import { OrderDto, OrderMapper } from '../orderMapper';
import { CartLineItemDto, CartLineItemMapper } from '../../user/cartLineItemMapper';
import { OrderLineItemDoc, OrderDoc, OrderPopulatedDoc, OrderLineItemPopulatedDoc } from '../model';
import { CartLineItemPopulatedDoc } from '../../user/model';

export class OrderQueriesRepoI {
  getOrderByOrderNumber: (orderNumber: string) => Promise<OrderDto | null>;
  getOrderByIdAndUser: (id: string, userId: string) => Promise<OrderDto | null>;
  getOrderItems: (orderNumber: string) => Promise<CartLineItemDto[]>;
  searchUserOrders: (userId: string, query: any) => Promise<{ orders: OrderDto[]; count: number }>;
}

export class OrderQueriesRepo implements OrderQueriesRepoI {
  constructor(private collection: Collection<OrderDoc>) {}

  async getOrderByOrderNumber(orderNumber: string) {
    const doc = await this.collection.findOne<OrderPopulatedDoc>({ orderNumber });
    if (!doc) return null;

    return OrderMapper.toDto(doc);
  }

  async getOrderByIdAndUser(id: string, userId: string) {
    const doc = await this.collection
      .aggregate<OrderPopulatedDoc>([
        {
          $match: {
            _id: id,
            user: userId,
          },
        },
        {
          $unwind: '$lineItems',
        },
        {
          $lookup: {
            from: 'keys',
            localField: 'lineItems.keys',
            foreignField: '_id',
            as: 'lineItems.keys',
          },
        },
        {
          $group: {
            _id: '$_id',
            document: { $first: '$$ROOT' },
            lineItems: { $push: '$lineItems' },
          },
        },
        {
          $set: {
            'document.lineItems': '$lineItems',
          },
        },
        {
          $replaceRoot: {
            newRoot: '$document',
          },
        },
        {
          $lookup: {
            from: 'products',
            let: { productIds: '$lineItems.product' },
            pipeline: [
              {
                $match: {
                  $expr: {
                    $in: ['$_id', '$$productIds'],
                  },
                },
              },
              {
                $lookup: {
                  from: 'platforms',
                  localField: 'platform',
                  foreignField: '_id',
                  as: 'platform',
                },
              },
              {
                $unwind: {
                  path: '$platform',
                  preserveNullAndEmptyArrays: true,
                },
              },
            ],
            as: 'products',
          },
        },

        // Replace lineItems.product with the populated product
        {
          $set: {
            lineItems: {
              $map: {
                input: '$lineItems',
                as: 'item',
                in: {
                  $mergeObjects: [
                    '$$item',
                    {
                      product: {
                        $arrayElemAt: [
                          {
                            $filter: {
                              input: '$products',
                              as: 'product',
                              cond: {
                                $eq: ['$$product._id', '$$item.product'],
                              },
                            },
                          },
                          0,
                        ],
                      },
                    },
                  ],
                },
              },
            },
          },
        },
      ])
      .next();

    if (!doc) return null;

    return OrderMapper.toDto(doc);
  }

  async getOrderItems(orderNumber: string) {
    const pipeline = [
      {
        $match: {
          orderNumber,
        },
      },
      { $unwind: '$lineItems' },
      { $replaceRoot: { newRoot: '$lineItems' } },
      {
        $lookup: {
          from: 'products',
          localField: 'product',
          foreignField: '_id',
          as: 'product',
        },
      },
      {
        $set: {
          product: { $arrayElemAt: ['$product', 0] },
        },
      },
    ];

    const docs = await this.collection.aggregate<CartLineItemPopulatedDoc>(pipeline).toArray();
    return CartLineItemMapper.toDtoList(docs);
  }

  async searchUserOrders(userId: string, query: any) {
    let { keyword = '', page = 1, limit = 12 } = query;

    const [result] = await this.collection
      .aggregate([
        {
          $match: {
            user: userId,
          },
        },
        {
          $lookup: {
            from: 'products',
            let: { productIds: '$lineItems.product' },
            pipeline: [
              {
                $match: {
                  $expr: {
                    $in: ['$_id', '$$productIds'],
                  },
                },
              },
              {
                $lookup: {
                  from: 'platforms',
                  localField: 'platform',
                  foreignField: '_id',
                  as: 'platform',
                },
              },
              {
                $unwind: {
                  path: '$platform',
                  preserveNullAndEmptyArrays: true,
                },
              },
            ],
            as: 'products',
          },
        },

        // Replace lineItems.product with the populated product
        {
          $set: {
            lineItems: {
              $map: {
                input: '$lineItems',
                as: 'item',
                in: {
                  $mergeObjects: [
                    '$$item',
                    {
                      product: {
                        $arrayElemAt: [
                          {
                            $filter: {
                              input: '$products',
                              as: 'product',
                              cond: {
                                $eq: ['$$product._id', '$$item.product'],
                              },
                            },
                          },
                          0,
                        ],
                      },
                    },
                  ],
                },
              },
            },
          },
        },
        {
          $unset: 'products',
        },
        {
          $match: {
            'lineItems.product.title': {
              $regex: keyword,
              $options: 'i',
            },
          },
        },
        { $sort: { createdAt: -1 } },
        {
          $facet: {
            orders: [{ $skip: (page - 1) * limit }, { $limit: limit }],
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
      orders: OrderMapper.toDtoList(result.orders),
      count: result.count,
    };
  }
}
