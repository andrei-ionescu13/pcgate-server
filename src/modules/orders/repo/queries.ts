import { Collection, ObjectId } from 'mongodb';
import { OrderDto, OrderMapper } from '../orderMapper';
import { CartLineItemDto, CartLineItemMapper } from '../../user/cartLineItemMapper';
import { OrderLineItemDoc, OrderDoc } from '../model';
import { ReviewMapper } from '../../review/reviewMapper';

export class OrderQueriesRepoI {
  getOrderByOrderNumber: (orderNumber: string) => Promise<OrderDto | null>;
  getOrderByIdAndUser: (id: string, userId: string) => Promise<OrderDto | null>;
  getOrderItems: (orderNumber: string) => Promise<CartLineItemDto[]>;
  searchUserOrders: (userId: string, query: any) => Promise<{ orders: OrderDto[]; count: number }>;
}

export class OrderQueriesRepo implements OrderQueriesRepoI {
  constructor(private collection: Collection<OrderDoc>) {}

  async getOrderByOrderNumber(orderNumber: string) {
    const doc = await this.collection.findOne({ orderNumber });
    if (!doc) return null;

    return OrderMapper.toDto(doc);
  }

  async getOrderByIdAndUser(id: string, userId: string) {
    const doc = await this.collection
      .aggregate<OrderDoc>([
        {
          $match: {
            _id: id,
            user: userId,
          },
        },
        {
          $lookup: {
            from: 'keys',
            localField: 'keys',
            foreignField: '_id',
            as: 'keys',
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

    const docs = await this.collection.aggregate<OrderLineItemDoc>(pipeline).toArray();
    return CartLineItemMapper.toDtoList(docs);
  }

  async searchUserOrders(userId: string, query: any) {
    let { keyword, page, limit } = query;
    keyword = keyword || '';

    const [result] = await this.collection
      .aggregate([
        {
          $match: {
            user: userId,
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
