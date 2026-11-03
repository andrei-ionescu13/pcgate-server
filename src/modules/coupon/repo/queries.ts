import { Collection } from 'mongodb';
import { CouponDto, CouponMapper } from '../couponMapper';
import { CouponDoc } from '../model';

export interface CouponQueriesRepoI {
  getCoupon: (id: string) => Promise<CouponDto | null>;
  searchUserCoupons: (
    userId: string,
    query: any,
  ) => Promise<{ coupons: CouponDto[]; count: number }>;
}

export class CouponQueriesRepo implements CouponQueriesRepoI {
  constructor(private collection: Collection<CouponDoc>) {}

  async getCoupon(id: string): Promise<CouponDto | null> {
    const doc = await this.collection
      .aggregate([
        {
          $match: {
            _id: id,
          },
        },
        {
          $lookup: {
            from: 'products',
            localField: 'products',
            foreignField: '_id',
            as: 'products',
          },
        },
        {
          $lookup: {
            from: 'users',
            localField: 'users',
            foreignField: '_id',
            as: 'users',
          },
        },
      ])
      .next();
    return CouponMapper.toDto(doc);
  }

  async searchUserCoupons(userId: string, query: any) {
    let { keyword = '', page = 1, limit = 12 } = query;

    const [result] = await this.collection
      .aggregate([
        {
          $match: {
            users: userId,
            code: {
              $regex: keyword,
              $options: 'i',
            },
            startDate: {
              $lte: new Date(),
            },
          },
        },
        // {
        //   $addFields: {
        //     status: {
        //       $cond: {
        //         if: { $in: ['$coupons._id', '$couponsUsed'] },
        //         then: 'used',
        //         else: {
        //           $cond: {
        //             if: {
        //               $or: [
        //                 { $eq: ['$coupons.endDate', null] },
        //                 { $gt: ['$coupons.endDate', new Date()] },
        //               ],
        //             },
        //             then: 'active',
        //             else: 'expired',
        //           },
        //         },
        //       },
        //     },
        //   },
        // },
        {
          $lookup: {
            from: 'products',
            localField: 'products',
            foreignField: '_id',
            as: 'products',
          },
        },
        { $sort: { createdAt: -1 } },
        {
          $facet: {
            coupons: [{ $skip: (page - 1) * limit }, { $limit: limit }],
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
      coupons: CouponMapper.toDtoList(result.coupons),
      count: result.count,
    };
  }
}
