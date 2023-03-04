import { ObjectId } from "mongodb";

const DEFAULT_LIMIT = 36;
const DEFAULT_PAGE = 0;

const getPage = (queryPage) => {
  if (queryPage) {
    try {
      return Number.parseInt(queryPage) - 1;
    } catch (error) {
      console.error(error)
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
      console.error(error)
      return DEFAULT_LIMIT;
    }
  }

  return DEFAULT_LIMIT;
}

export class ProductDb {
  ProductModel

  constructor(ProductModel) {
    this.ProductModel = ProductModel;
  }


  searchProducts = async (query) => {
    let { keyword, skip, limit, os, genres, sortBy, sort, platforms, price_min, price_max, page } = query;
    sortBy = sortBy || 'release_date';
    keyword = keyword || ''
    os = os ? os.split(',') : [];
    platforms = platforms ? platforms.split(',') : [];
    genres = genres ? genres.split(',') : [];
    skip = skip || 0;
    page = getPage(page);
    limit = getLimit(limit);


    const mappedSortBy = {
      name: {
        key: 'title',
        order: 1
      },
      'price_asc': {
        key: 'price',
        order: 1
      },
      'price_desc': {
        key: 'price',
        order: -1
      },
      'discount': {
        key: 'discount',
        order: -1
      },
      'release_date': {
        key: 'releaseDate',
        order: -1
      },
    }
    const sortByKey = mappedSortBy[sortBy].key;
    const sortByOrder = mappedSortBy[sortBy].order;

    const orQuery = [];

    if (os.length) {
      orQuery.push(...os.map((x) => ({
        os: {
          $regex: x,
          $options: 'i'
        }
      })))
    }

    if (genres.length) {
      orQuery.push(...genres.map((x) => ({
        'genres.name': {
          $regex: x,
          $options: 'i'
        }
      })))
    }

    if (platforms.length) {
      orQuery.push(...platforms.map((x) => ({
        'platform.name': {
          $regex: x,
          $options: 'i'
        }
      })))
    }

    let result = await this.ProductModel.aggregate([
      {
        $lookup: {
          from: 'genres',
          localField: 'genres',
          foreignField: '_id',
          as: 'genres'
        }
      },
      {
        $lookup: {
          from: 'discounts',
          localField: 'discount',
          foreignField: '_id',
          as: 'discount'
        }
      },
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
          "discount": {
            $arrayElemAt: ["$discount", 0]
          },
          "platform": {
            $arrayElemAt: ["$platform", 0]
          }
        }
      },
      {
        $addFields: {
          hasDiscount: {
            $cond: [
              {
                $and: [
                  { $lte: ["$discount.startDate", new Date()] },
                  {
                    $or: [
                      { $eq: ["$discount.endDate", null] },
                      { $gt: ["$discount.endDate", new Date()] }
                    ]
                  },
                ]
              },
              true,
              false
            ]
          }
        }
      },
      {
        $addFields: {
          price: {
            $cond: {
              if: { $eq: ["$hasDiscount", true] },
              then: {
                $cond: {
                  if: { $eq: ["$discount.type", 'percentage'] },
                  then: {
                    $subtract: [
                      "$price",
                      {
                        $divide: [
                          "$discount.value",
                          { $multiply: ["$price", 100] }
                        ]
                      }
                    ]
                  },
                  else: {
                    $subtract: [
                      "$price",
                      "$discount.value"
                    ]
                  }
                }
              },
              else: "$price"
            }
          },
          initialPrice: {
            $cond: {
              if: { $eq: ["$hasDiscount", true] },
              then: "$price",
              else: "$initialPrice"
            }
          },
        }
      },
      {
        $addFields: {
          discount: {
            $cond: {
              if: { $eq: ["$hasDiscount", true] },
              then: {
                $divide: [
                  {
                    $multiply: [
                      {
                        $subtract: [
                          "$initialPrice",
                          "$price"
                        ]
                      },
                      100
                    ]
                  },
                  "$initialPrice"
                ]
              },
              else: 0
            }
          }
        }
      },
      {
        $match: {
          $and: [
            {
              title: {
                $regex: keyword,
                $options: 'i'
              },
            },
            !!price_min ? { price: { $gte: Number.parseFloat(price_min) } } : {},
            !!price_max ? { price: { $lte: Number.parseFloat(price_max) } } : {},
            !!orQuery.length ? ({ $or: orQuery }) : {}
          ]
        }
      },
      { $sort: { [sortByKey]: sortByOrder } },
      {
        $addFields: {
          discount: {
            $floor: '$discount'
          }
        }
      },
      {
        $facet: {
          products: [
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


    // const checkDiscountIsActive = (discount) => {
    //   if (!discount) return false;
    //   return discount.startDate.getTime() <= Date.now() && (!discount.endDate || discount.endDate.getTime() > Date.now())
    // }

    // const applyDiscount = (price, discount) => {
    //   if (discount.type === "percentage") {
    //     return price - (discount.value / 100 * price)
    //   }

    //   return price - discount.value;
    // }

    // products = products.map((product) => {
    //   return ({
    //     ...product,
    //     price: checkDiscountIsActive(product?.discount) ? applyDiscount(product.price, product.discount) : product.price,
    //     initialPrice: checkDiscountIsActive(product?.discount) ? product.price : product.initialPrice
    //   })
    // })

    return result[0]

  }
  createProduct = (props) => this.ProductModel.create(props);

  // getProduct = (id) => this.ProductModel.findOne({ _id: id }).populate('genres publisher platform discount').lean()
  getProduct = async (id) => {
    const result = await this.ProductModel.aggregate([
      {
        $match: { _id: ObjectId(id) }
      },
      {
        $lookup: {
          from: 'genres',
          localField: 'genres',
          foreignField: '_id',
          as: 'genres'
        }
      },
      {
        $lookup: {
          from: 'discounts',
          localField: 'discount',
          foreignField: '_id',
          as: 'discount'
        }
      },
      {
        $lookup: {
          from: 'platforms',
          localField: 'platform',
          foreignField: '_id',
          as: 'platform'
        }
      },
      {
        $lookup: {
          from: 'publishers',
          localField: 'publisher',
          foreignField: '_id',
          as: 'publishers'
        }
      },
      {
        $lookup: {
          from: 'keys',
          localField: 'keys',
          foreignField: '_id',
          as: 'keys'
        }
      },
      {
        $addFields: {
          keyCount: {
            "$size": {
              "$filter": {
                "input": "$keys",
                "cond": { "$eq": ["$$this.availability", "available"] }
              }
            }
          },
          // 'keyCount': {
          //   '$size': '$keys'
          // },
          "discount": {
            $arrayElemAt: ["$discount", 0]
          }
        }
      },
      {
        $addFields: {
          hasDiscount: {
            $cond: [
              {
                $and: [
                  { $lte: ["$discount.startDate", new Date()] },
                  {
                    $or: [
                      { $eq: ["$discount.endDate", null] },
                      { $gt: ["$discount.endDate", new Date()] }
                    ]
                  },
                ]
              },
              true,
              false
            ]
          }
        }
      },
      {
        $addFields: {
          price: {
            $cond: {
              if: { $eq: ["$hasDiscount", true] },
              then: {
                $cond: {
                  if: { $eq: ["$discount.type", 'percentage'] },
                  then: {
                    $subtract: [
                      "$price",
                      {
                        $divide: [
                          "$discount.value",
                          { $multiply: ["$price", 100] }
                        ]
                      }
                    ]
                  },
                  else: {
                    $subtract: [
                      "$price",
                      "$discount.value"
                    ]
                  }
                }
              },
              else: "$price"
            }
          },
          initialPrice: {
            $cond: {
              if: { $eq: ["$hasDiscount", true] },
              then: "$price",
              else: "$initialPrice"
            }
          },
        }
      }
    ])

    return result[0]
  }

  getProductBySlug = async (slug) => {
    // return this.ProductModel.findOne({ slug }).populate('genres publisher platform discount').lean()
    const result = await this.ProductModel.aggregate([
      {
        $match: {
          slug
        }
      },
      {
        $lookup: {
          from: 'genres',
          localField: 'genres',
          foreignField: '_id',
          as: 'genres'
        }
      },
      {
        $lookup: {
          from: 'discounts',
          localField: 'discount',
          foreignField: '_id',
          as: 'discount'
        }
      },
      {
        $lookup: {
          from: 'platforms',
          localField: 'platform',
          foreignField: '_id',
          as: 'platform'
        }
      },
      {
        $lookup: {
          from: 'publishers',
          localField: 'publisher',
          foreignField: '_id',
          as: 'publisher'
        }
      },
      {
        $addFields: {
          "platform": {
            $arrayElemAt: ["$platform", 0]
          },
          "publisher": {
            $arrayElemAt: ["$publisher", 0]
          },
          "discount": {
            $arrayElemAt: ["$discount", 0]
          }
        }
      },
    ]);

    return result[0]
  }

  getProducts = (ids) => this.ProductModel.aggregate([
    {
      $match: {
        _id: { $in: ids }
      }
    },
    {
      $lookup: {
        from: 'genres',
        localField: 'genres',
        foreignField: '_id',
        as: 'genres'
      }
    },
    {
      $lookup: {
        from: 'discounts',
        localField: 'discount',
        foreignField: '_id',
        as: 'discount'
      }
    },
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
        $addFields: {
          'keyCount': {
            '$size': '$keys'
          },
          "discount": {
            $arrayElemAt: ["$discount", 0]
          }
        }
      }
    },
    {
      $addFields: {
        hasDiscount: {
          $cond: [
            {
              $and: [
                { $lte: ["$discount.startDate", new Date()] },
                {
                  $or: [
                    { $eq: ["$discount.endDate", null] },
                    { $gt: ["$discount.endDate", new Date()] }
                  ]
                },
              ]
            },
            true,
            false
          ]
        }
      }
    },
    {
      $addFields: {
        price: {
          $cond: {
            if: { $eq: ["$hasDiscount", true] },
            then: {
              $cond: {
                if: { $eq: ["$discount.type", 'percentage'] },
                then: {
                  $subtract: [
                    "$price",
                    {
                      $divide: [
                        "$discount.value",
                        { $multiply: ["$price", 100] }
                      ]
                    }
                  ]
                },
                else: {
                  $subtract: [
                    "$price",
                    "$discount.value"
                  ]
                }
              }
            },
            else: "$price"
          }
        },
        initialPrice: {
          $cond: {
            if: { $eq: ["$hasDiscount", true] },
            then: "$price",
            else: "$initialPrice"
          }
        },
      }
    },
    {
      $addFields: {
        discount: {
          $cond: {
            if: { $eq: ["$hasDiscount", true] },
            then: {
              $divide: [
                {
                  $multiply: [
                    {
                      $subtract: [
                        "$initialPrice",
                        "$price"
                      ]
                    },
                    100
                  ]
                },
                "$initialPrice"
              ]
            },
            else: 0
          }
        }
      }
    },
    {
      $addFields: {
        discount: {
          $floor: '$discount'
        }
      }
    },
  ])

  deleteProduct = (id) => this.ProductModel.remove({ _id: id });

  deleteMultipleProducts = (ids) => this.ProductModel.deleteMany({ _id: { $in: ids } });

  // listProducts = () => this.ProductModel.aggregate([
  //   {
  //     $lookup: {
  //       from: "keys",
  //       localField: "_id",
  //       foreignField: "product",
  //       as: "keys",
  //     },
  //   },
  //   {
  //     $project: {
  //       _id: 1,
  //       'keys.value': 1,
  //       'keys.status': 1,
  //     }
  //   }
  // ]);

  updateProduct = (id, props) => this.ProductModel.findOneAndUpdate({ _id: id }, { $set: props }, { new: true }).populate('genres publisher platform').exec();

  // searchProducts = (query) => {
  //   const { keyword = '', sortBy = 'createdAt', sortOrder = 'desc', status, page = 0, limit = 10 } = query;

  //   return this.ProductModel
  //     .find({
  //       title: {
  //         $regex: keyword,
  //         $options: 'i'
  //       },
  //       ...status && ({
  //         status
  //       })
  //     })
  //     .sort({
  //       [sortBy]: sortOrder
  //     })
  //     .skip(page * limit)
  //     .limit(limit)
  //     .exec()
  // }

  listNewReleases = () => {
    // const date = new Date();
    // date.setMonth(date.getMonth() - 1);

    return this.ProductModel
      .find({})
      .limit(12)
      .populate('platform')
      .lean()
  }

  getProductsCount = (query) => {
    const { status } = query;

    return this.ProductModel
      .find({
        ...status && ({
          status
        })
      })
      .count()
  }

  // searchProductKeys = async (id, query) => {
  //   let { keyword = '', status, page = 0, limit = 10 } = query;

  //   const result = await this.ProductModel
  //     .aggregate([
  //       { $match: { _id: ObjectId(id) } },
  //       {
  //         $lookup: {
  //           from: "keys",
  //           localField: "_id",
  //           foreignField: "product",
  //           as: "keys",
  //         },
  //       },
  //       { $unwind: '$keys' },
  //       {
  //         $match: {
  //           'keys.value': {
  //             $regex: keyword,
  //             $options: 'i'
  //           },
  //           ...status && ({
  //             'keys.status': status
  //           })
  //         }
  //       },
  //       {
  //         $sort: {
  //           'keys.createdAt': 1
  //         }
  //       },
  //       {
  //         '$facet': {
  //           count: [
  //             { '$count': 'count' },
  //           ],
  //           keys: [
  //             { $skip: page * limit },
  //             { $limit: limit },
  //             {
  //               $group: {
  //                 _id: '$_id',
  //                 keys: {
  //                   $push: '$keys'
  //                 }
  //               }
  //             }
  //           ]
  //         }
  //       },
  //       {
  //         $addFields: {
  //           "count": {
  //             $arrayElemAt: ["$count", 0]
  //           },
  //           "keys": {
  //             $arrayElemAt: ["$keys", 0]
  //           },
  //         }
  //       },
  //       {
  //         $project: {
  //           count: "$count.count",
  //           keys: "$keys.keys",
  //         }
  //       }
  //     ]).exec();

  //   return {
  //     count: result[0].count,
  //     keys: result[0]?.keys || []
  //   }
  // }

  deleteProductsGenre = (genreId) => {
    return this.ProductModel.update(
      { genres: genreId },
      { $pull: { genres: genreId } },
    )
  }

  deleteProductKey = (productId, keyId) => {
    return this.ProductModel.updateOne({ _id: ObjectId(productId) }, {
      $pull: {
        keys: ObjectId(keyId)
      },
    });
  }

  addProductKey = (productId, keyId) => {
    return this.ProductModel.updateOne({ _id: productId }, {
      $push: {
        keys: keyId
      },
    });

  }
  addProductReview = (productId, reviewId) => {
    return this.ProductModel.updateOne({ _id: productId }, {
      $push: {
        reviews: reviewId
      },
    });
  }
  // getProductsCount = ({ keyword = '', status, tag }) => this.ProductModel
  //   .find({
  //     title: {
  //       $regex: keyword,
  //       $options: 'i'
  //     },
  //     ...status && ({
  //       status
  //     }),
  //     ...tag && ({
  //       tag
  //     }),
  //   })
  //   .count()

  // duplicateProduct = async (id) => {
  //   const article = await this.getProduct(id);
  //   let { _id, ...articleProps } = article._doc;
  //   articleProps.status = 'draft';
  //   const newProduct = await this.createProduct(articleProps)
  //   return newProduct
  // }

  searchProductReviews = async (id) => {
    const result = await this.ProductModel.aggregate([
      {
        $match: {
          _id: ObjectId(id)
        }
      },
      {
        $project: {
          _id: 0,
          reviews: '$reviews'
        },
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
        $match: {
          status: 'published'
        }
      },
      { $sort: { createdAt: -1 } }
    ])

    return result
  }

  getProductReviewsCount = async (id, query) => {
    const { keyword = '', status } = query;
    let { sortBy = 'createdAt' } = query;

    if (sortBy === 'user') {
      sortBy = 'user.email'
    }

    const result = await this.ProductModel.aggregate([
      {
        $match: {
          _id: ObjectId(id)
        }
      },
      {
        $project: {
          _id: 0,
          reviews: '$reviews'
        },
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
          from: 'users',
          localField: 'user',
          foreignField: '_id',
          as: 'user'
        }
      },
      {
        $set: {
          user: { $arrayElemAt: ["$user", 0] }
        }
      },
      {
        $match: {
          $and: [
            {
              $or: [
                {
                  'user.email': {
                    $regex: keyword,
                    $options: 'i'
                  }
                },
              ]
            },
            {
              ...status && ({
                status
              }),
            }
          ]
        }
      },
      { $count: 'count' },
    ])

    return result[0]?.count || 0;
  }

  listProductReviews = async (slug) => {
    const result = await this.ProductModel.aggregate([
      {
        $match: {
          slug: slug
        }
      },
      {
        $project: {
          _id: 0,
          reviews: '$reviews'
        },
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
        $match: {
          status: 'published'
        }
      },
    ])

    return result;
  }

  deleteReview = (id, reviewId) => this.ProductModel.findOneAndUpdate(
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
}