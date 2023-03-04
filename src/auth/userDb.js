import { ObjectId } from "mongodb";
const DEFAULT_LIMIT = 2;
const DEFAULT_PAGE = 0;

const getPage = (queryPage) => {
  if (queryPage) {
    try {
      const parsed = Number.parseInt(queryPage);

      if (parsed > 0) return Number.parseInt(queryPage) - 1;

      return DEFAULT_PAGE;
    } catch (error) {
      console.log(error)
      return DEFAULT_PAGE;
    }
  }

  return DEFAULT_PAGE;
}

const getLimit = (queryLimit) => {
  if (queryLimit) {
    try {
      const limit = Number.parseInt(queryLimit);

      return limit > DEFAULT_LIMIT ? DEFAULT_LIMIT : limit;
    } catch (error) {
      console.log(error)
      return DEFAULT_LIMIT;
    }
  }

  return DEFAULT_LIMIT;
}
export class UserDb {
  UserModel;

  constructor(UserModel) {
    this.UserModel = UserModel;
  }

  create = (props) => this.UserModel.create(props);

  findByEmail = (email) => this.UserModel.findOne({ email })

  findProductFromWishlist = (id, productId) => this.UserModel.findOne({
    _id: id,
    'wishlist.product': productId
  })

  getUser = async (id) => {
    const result = await this.UserModel.aggregate([
      {
        $match: {
          _id: ObjectId(id)
        }
      },
      {
        $addFields: {
          wishlist: "$wishlist.product"
        }
      },
      {
        $addFields: {
          'avatar': {
            $cond: [
              { "$gt": ['$avatar.url', null] },
              "$avatar.url",
              '$avatar'
            ]
          }
        }
      },
      {
        $project: {
          "avatar": 1,
          "cart": 1,
          "email": 1,
          "wishlist": 1,
        }
      }
    ])

    return result?.[0]
  }

  getUserFull = async (id) => {
    const result = await this.UserModel.aggregate([
      {
        $match: {
          _id: ObjectId(id)
        }
      },
      {
        $addFields: {
          wishlist: "$wishlist.product"
        }
      },
    ])

    return result?.[0]
  }

  getUserOrders = async (id, query) => {
    let { keyword, page, limit } = query;
    keyword = keyword || "";
    page = getPage(page);
    limit = getLimit(limit);

    const result = await this.UserModel.aggregate([
      {
        $match: {
          _id: ObjectId(id)
        }
      },
      {
        $lookup: {
          from: "orders",
          localField: "orders",
          foreignField: "_id",
          as: "orders",
        },
      },
      { $unwind: "$orders" },
      { $replaceRoot: { newRoot: "$orders" } },
      {
        $match: {
          'lineItems.product.title': {
            $regex: keyword,
            $options: 'i'
          },
        }
      },
      { $sort: { createdAt: -1 } },
      {
        $facet: {
          orders: [
            { $skip: page * limit },
            { $limit: limit }
          ],
          count: [{ $count: 'count' }]
        }
      },
      {
        $addFields: {
          count: { $arrayElemAt: ["$count", 0] }
        }
      },
      {
        $addFields: {
          count: "$count.count"
        }
      }

    ])

    return result[0];
  }

  getUserPromoCodes = async (id, query) => {
    let { keyword, page, limit } = query;
    keyword = keyword || "";
    page = getPage(page);
    limit = getLimit(limit);

    const result = await this.UserModel.aggregate([
      {
        $match: {
          _id: ObjectId(id)
        }
      },
      {
        $lookup: {
          from: "promocodes",
          localField: "promoCodes",
          foreignField: "_id",
          as: "promoCodes",
        },
      },
      { $unwind: "$promoCodes" },
      {
        $match: {
          'promoCodes.startDate': {
            $lte: new Date()
          }
        }
      },
      {
        $addFields: {
          'promoCodes.status': {
            $cond: {
              if: { $in: ["$promoCodes._id", '$promoCodesUsed'] },
              then: 'used',
              else: {
                $cond: {
                  if: {
                    $or: [
                      { $eq: ["$promoCodes.endDate", null] },
                      { $gt: ["$promoCodes.endDate", new Date()] }
                    ]
                  },
                  then: 'active',
                  else: 'expired'
                }
              }
            }
          },
        }
      },
      { $replaceRoot: { newRoot: "$promoCodes" } },
      {
        $lookup: {
          from: "products",
          localField: "products",
          foreignField: "_id",
          as: "products",
        },
      },
      {
        $match: {
          'code': {
            $regex: keyword,
            $options: 'i'
          },
        }
      },
      { $sort: { createdAt: -1 } },
      {
        $facet: {
          promoCodes: [
            { $skip: page * limit },
            { $limit: limit }
          ],
          count: [{ $count: 'count' }]
        }
      },
      {
        $addFields: {
          count: { $arrayElemAt: ["$count", 0] }
        }
      },
      {
        $addFields: {
          count: "$count.count"
        }
      }

    ])

    return result[0];
  }

  getUserOrder = async (id, orderId) => {
    const result = await this.UserModel.aggregate([
      {
        $match: {
          _id: ObjectId(id)
        }
      },
      {
        $lookup: {
          from: "orders",
          localField: "orders",
          foreignField: "_id",
          as: "orders",
        },
      },
      { $unwind: "$orders" },
      { $replaceRoot: { newRoot: "$orders" } },
      { $match: { _id: ObjectId(orderId) } },
      // {
      //   $set: {
      //     'lineItems.keys': {
      //       $map: {
      //         input: '$lineItems',
      //         as: 'asd',
      //         in: {
      //           $mergeObjects: [
      //             "$$asd",
      //             {
      //               'keys_temp': {
      //                 $filter: {
      //                   input: "$keys_temp",
      //                   as: "keys_temp",
      //                   cond: {
      //                     $eq: [
      //                       "$$asd.keys",
      //                       "$$keys_temp"
      //                     ]
      //                   }
      //                 }
      //               }
      //             }
      //           ]
      //         }
      //       }
      //     }
      //   }
      // }
    ])

    return result?.[0];
  }

  getUserOrderByKey = async (id, productKey) => {
    const result = await this.UserModel.aggregate([
      {
        $match: {
          _id: ObjectId(id)
        }
      },
      {
        $lookup: {
          from: "orders",
          localField: "orders",
          foreignField: "_id",
          as: "orders",
        },
      },
      { $unwind: "$orders" },
      { $replaceRoot: { newRoot: "$orders" } },
      { $match: { 'lineItems.keys': ObjectId(productKey) } },

    ])

    return result?.[0];
  }

  updateUser = (id, props) => this.UserModel.findOneAndUpdate({ _id: id }, { $set: props }, { new: true }).exec();

  addUserReview = (userId, reviewId) => this.UserModel.updateOne({ _id: userId }, {
    $push: {
      reviews: reviewId
    },
  });

  addUserLibraryItem = (userId, item) => this.UserModel.updateOne({ _id: userId }, {
    $push: {
      library: item
    },
  });

  addProductToWishlist = (id, productId) => this.UserModel.updateOne({ _id: id }, {
    $push: {
      wishlist: {
        addedAt: Date.now(),
        product: productId
      }
    },
  });

  addOrder = (id, orderId) => this.UserModel.updateOne({ _id: id }, {
    $push: {
      orders: orderId
    },
  });

  removeProductFromWishlist = (id, productId) => this.UserModel.updateOne({ _id: id }, {
    $pull: {
      wishlist: {
        product: productId
      }
    },
  });

  deleteReview = (id, reviewId) => this.UserModel.findOneAndUpdate(
    { _id: id },
    {
      $pull: {
        reviews: reviewId
      },
    },
    {
      new: true
    })
    .exec()

  getWishlist = async (id) => {
    const result = await this.UserModel.aggregate([
      {
        $match: {
          _id: ObjectId(id)
        }
      },
      { $unwind: "$wishlist" },
      { $replaceRoot: { newRoot: "$wishlist" } },
      {
        $lookup: {
          from: 'products',
          localField: 'product',
          foreignField: '_id',
          as: 'product'
        }
      },
      {
        $addFields: {
          "product": {
            $arrayElemAt: ["$product", 0]
          },
        }
      },
      { $replaceRoot: { newRoot: "$product" } },

      {
        $lookup: {
          from: 'platforms',
          localField: 'platform',
          foreignField: '_id',
          as: 'platform'
        }
      },
      {
        $addFields: {
          "platform": {
            $arrayElemAt: ["$platform", 0]
          }
        }
      },
    ])

    return result;
  }

  listUserReviews = async (id, query) => {
    let { keyword, page, limit, sortBy } = query;
    keyword = keyword || "";
    page = getPage(page);
    limit = getLimit(limit);
    sortBy = sortBy || 'createdAt';

    const mappedSortBy = {
      createdAt: {
        key: 'createdAt',
        order: -1
      },
      'productTitle': {
        key: 'product.title',
        order: 1
      },
    }

    const sortByKey = mappedSortBy[sortBy].key;
    const sortByOrder = mappedSortBy[sortBy].order;

    const result = await this.UserModel.aggregate([
      {
        $match: {
          _id: ObjectId(id)
        }
      },
      {
        $lookup: {
          from: 'reviews',
          localField: 'reviews',
          foreignField: '_id',
          as: 'reviews'
        }
      },
      { $unwind: "$reviews" },
      { $replaceRoot: { newRoot: "$reviews" } },
      {
        $lookup: {
          from: 'products',
          localField: 'product',
          foreignField: '_id',
          as: 'product'
        }
      },
      {
        $addFields: {
          "product": {
            $arrayElemAt: ["$product", 0]
          }
        }
      },
      // {
      //   $match: {
      //     status: 'published'
      //   }
      // },
      {
        $match: {
          'product.title': {
            $regex: keyword,
            $options: 'i'
          },
        }
      },
      { $sort: { [sortByKey]: sortByOrder } },
      {
        $facet: {
          reviews: [
            { $skip: page * limit },
            { $limit: limit }
          ],
          count: [{ $count: 'count' }]
        }
      },
      {
        $addFields: {
          count: { $arrayElemAt: ["$count", 0] }
        }
      },
      {
        $addFields: {
          count: "$count.count"
        }
      }
    ])
    return result[0]
  }

  getLibrary = async (id, query) => {
    let { keyword, page, limit, sortBy } = query;
    keyword = keyword || "";
    page = getPage(page);
    limit = getLimit(limit);
    sortBy = sortBy || 'createdAt';

    const mappedSortBy = {
      createdAt: {
        key: 'createdAt',
        order: -1
      },
      'productTitle': {
        key: 'product.title',
        order: 1
      },
    }

    const sortByKey = mappedSortBy[sortBy].key;
    const sortByOrder = mappedSortBy[sortBy].order;

    const result = await this.UserModel.aggregate([
      {
        $match: {
          _id: ObjectId(id)
        }
      },
      { $unwind: "$library" },
      { $replaceRoot: { newRoot: "$library" } },
      {
        $lookup: {
          from: 'keys',
          localField: 'key',
          foreignField: '_id',
          as: 'key'
        }
      },
      {
        $addFields: {
          "key": {
            $arrayElemAt: ["$key", 0]
          }
        }
      },
      // {
      //   $match: {
      //     status: 'published'
      //   }
      // },
      {
        $match: {
          'product.title': {
            $regex: keyword,
            $options: 'i'
          },
        }
      },
      { $sort: { [sortByKey]: sortByOrder } },
      {
        $facet: {
          items: [
            { $skip: page * limit },
            { $limit: limit }
          ],
          count: [{ $count: 'count' }]
        }
      },
      {
        $addFields: {
          count: { $arrayElemAt: ["$count", 0] }
        }
      },
      {
        $addFields: {
          count: "$count.count"
        }
      }
    ])
    return result[0]
  }
}