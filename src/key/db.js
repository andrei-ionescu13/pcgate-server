import { ObjectId } from "mongodb";
import { KeyModel } from "./index.js";

export class KeysDb {
  KeyModel;

  constructor(KeyModel) {
    this.KeyModel = KeyModel;
  }

  getRandomKeysForProduct = (productId, n) => this.KeyModel.aggregate([
    {
      $match: {
        product: ObjectId(productId),
        availability: 'available'
      }
    },
    { $sample: { size: n } }
  ]);

  createKey = (props) => this.KeyModel.create(props);

  getKey = (id) => this.KeyModel.findOne({ _id: id }).exec()

  deleteKey = (id) => this.KeyModel.deleteOne({ _id: id });

  // deleteMultipleKeys = (ids) => this.KeyModel.deleteMany({ _id: { $in: ids } });

  // // listKeys = (ids) => this.KeyModel.find({ _id: { $in: ids } });

  updateKey = (id, props) => this.KeyModel.findOneAndUpdate({ _id: id }, { $set: props }, { new: true }).exec();

  searchKeys = (query) => {
    const { keyword = '', status, page = 0, limit = 10 } = query;

    return this.KeyModel
      .find({
        value: {
          $regex: keyword,
          $options: 'i'
        },
        ...status && ({
          status
        })
      })
      .sort({
        createdAt: 'desc'
      })
      .skip(page * limit)
      .limit(limit)
      .populate('product')
      .exec()
  }

  getKeysCount = (query) => {
    const { keyword = '', status } = query;

    return this.KeyModel
      .find({
        value: {
          $regex: keyword,
          $options: 'i'
        },
        ...status && ({
          status
        })
      })
      .count()
  }

  // searchKeyKeys = async (id, query = {}) => {
  //   const { keyword = '', status, page, perPage } = query;

  //   const result = await this.KeyModel
  //     .aggregate([
  //       { $match: { _id: ObjectId(id) } },
  //       { $unwind: '$keys' },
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
  //             {
  //               $match: {
  //                 'keys.value': {
  //                   $regex: keyword,
  //                   $options: 'i'
  //                 },
  //                 ...status && ({
  //                   'keys.status': status
  //                 })
  //               }
  //             },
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

  // deleteKeyKey = (keyId, keyId) => {
  //   return this.KeyModel.updateOne({ _id: ObjectId(keyId) }, {
  //     $pull: {
  //       keys: {
  //         _id: ObjectId(keyId)
  //       },
  //     },
  //   });
  // }

  // addKeyKey = (keyId, key) => {
  //   return this.KeyModel.updateOne({ _id: ObjectId(keyId) }, {
  //     $push: {
  //       keys: new KeyModel({ value: key })
  //     },
  //   });
  // }
  // getKeysCount = ({ keyword = '', status, tag }) => this.KeyModel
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

  // duplicateKey = async (id) => {
  //   const article = await this.getKey(id);
  //   let { _id, ...articleProps } = article._doc;
  //   articleProps.status = 'draft';
  //   const newKey = await this.createKey(articleProps)
  //   return newKey
  // }
}