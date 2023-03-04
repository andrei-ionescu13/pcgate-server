import { ObjectId } from 'mongodb';
const DEFAULT_LIMIT = 8;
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
const buildIntervalQuery = (status) => {
  if (status === 'expired') {
    return {
      endDate: {
        $exists: true,
        $ne: null,
        $lte: Date.now()
      }
    }
  }

  if (status === 'active') {
    return {
      startDate: {
        $lte: Date.now()
      }
    }
  }

  if (status === 'scheduled') {
    return {
      $or: [
        {
          $and: [
            {
              endDate: {
                $gt: Date.now(),
                $exists: true,
                $ne: null
              }
            },
            {
              startDate: {
                $gt: Date.now()
              }
            },
          ]
        },
        {
          $and: [
            {
              endDate: null
            },
            {
              startDate: {
                $gt: Date.now()
              }
            },
          ]
        }
      ]
    }
  }

  return {}
}

export class CollectionDb {
  CollectionModel;

  constructor(CollectionModel) {
    this.CollectionModel = CollectionModel;
  }

  createCollection = (props) => this.CollectionModel.create(props);

  getCollectionBySlug = async (slug) => {
    const result = await this.CollectionModel.aggregate([
      {
        $match: {
          slug
        },
      },
      { $unset: "products" }
    ])

    return result[0]
  }

  listCollectionBySlugProducts = async (slug, query) => {
    let { page } = query;
    page = getPage(page);

    const result = await this.CollectionModel.aggregate([
      {
        $match: {
          slug
        },
      },
      {
        $lookup: {
          from: "products",
          localField: "products",
          foreignField: "_id",
          as: "products",
        }
      },
      { $unwind: "$products" },
      { $replaceRoot: { newRoot: "$products" } },
      {
        $lookup: {
          from: "platforms",
          localField: "platform",
          foreignField: "_id",
          as: "platform",
        }
      },
      {
        $addFields: {
          platform: { $arrayElemAt: ["$platform", 0] }
        }
      },
      {
        $facet: {
          products: [
            { $skip: page * DEFAULT_LIMIT },
            { $limit: DEFAULT_LIMIT }
          ],
          hasNext: [
            { $skip: (page + 1) * DEFAULT_LIMIT },
            { $limit: DEFAULT_LIMIT }
          ]
        }
      }

    ]);

    return {
      products: result?.[0].products,
      hasNext: !!result?.[0].hasNext.length
    }
  }

  deleteCollection = (id) => this.CollectionModel.remove({ _id: id });

  deleteMultipleCollections = (ids) => this.CollectionModel.deleteMany({ _id: { $in: ids } });

  // listCollections = (ids) => this.CollectionModel.find({ _id: { $in: ids } });

  updateCollection = (id, props) => this.CollectionModel.findOneAndUpdate({ _id: ObjectId(id) }, { $set: { ...props, updatedAt: Date.now() } }, { new: true })

  listCollections = () => {
    return this.CollectionModel
      .find({
        $or: [
          {
            $and: [
              {
                endDate: {
                  $gte: Date.now(),
                  $exists: true,
                  $ne: null
                }
              },
              {
                startDate: {
                  $lte: Date.now()
                }
              },
            ]
          },
          {
            $and: [
              {
                endDate: null
              },
              {
                startDate: {
                  $lte: Date.now()
                }
              },
            ]
          }
        ]
      })
      .sort({
        createdAt: 'desc'
      })
      .limit(5)
      .exec()
  }

  getCollectionsCount = (query) => {
    const { keyword = '', status } = query;
    const intervalQuery = buildIntervalQuery(status);

    return this.CollectionModel
      .find({
        $and: [
          {
            title: {
              $regex: keyword,
              $options: 'i'
            },
          },
          intervalQuery
        ]
      })
      .count()
  }

  duplicateCollection = async (id) => {
    const collection = await this.getCollectionBySlug(id);
    let { _id, ...collectionProps } = collection._doc;

    collectionProps.status = 'draft';
    collectionProps.createdAt = Date.now();

    const newCollection = await this.createCollection(collectionProps)
    return newCollection
  }

  removeProductFromCollections = (productId) => this.CollectionModel.updateMany(
    { products: productId },
    {
      $pull: {
        products: productId
      },
    },
    {
      new: true
    }
  )
    .exec()

}