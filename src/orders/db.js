import { ObjectId } from 'mongodb';
import crypto from "crypto"
export class OrderDb {
  OrderModel;

  constructor(OrderModel) {
    this.OrderModel = OrderModel;
  }

  getOrder = (id) => this.OrderModel.findOne({ _id: ObjectId(id) }).exec()

  getOrderByOrderNumber = (orderNumber) => this.OrderModel.findOne({ orderNumber }).exec()

  // deleteOrder = (id) => this.OrderModel.remove({ _id: id });

  // deleteMultipleOrders = (ids) => this.OrderModel.deleteMany({ _id: { $in: ids } });

  createOrder = (props) => this.OrderModel.create(props);

  getOrderItems = (orderNumber) => this.OrderModel.aggregate([
    {
      $match: {
        orderNumber
      },
    },
    { $unwind: '$lineItems' },
    { $replaceRoot: { newRoot: "$lineItems" } },
    {
      $lookup:
      {
        from: "products",
        localField: "product",
        foreignField: "_id",
        as: "product"
      }
    },
    {
      $set: {
        product: { $arrayElemAt: ["$product", 0] }
      }
    }
    // { $project: { lineItems: 1, _id: 0 } },
    // {
    //   $addFields: {
    //     "count": {
    //       $arrayElemAt: ["$count", 0]
    //     },
    //   }
    // },

    // {
    //   $match: {
    //     finalPrice: 4256.218
    //   }
    // }

  ])

  updateOrder = (id, props) => this.OrderModel.findOneAndUpdate({ _id: ObjectId(id) }, { $set: props }, { new: true })

  searchOrders = (query) => {
    const { keyword = '', sortBy = 'createdAt', sortOrder = 'desc', page = 0, limit = 10, status, paymentStatus, fulfillmentStatus } = query;

    return this.OrderModel
      .find({
        $and: [{
          $or: [
            {
              orderNumber: {
                $regex: keyword,
                $options: 'i'
              }
            },
            {
              email: {
                $regex: keyword,
                $options: 'i'
              }
            },
          ],
        },
        ...status || paymentStatus || fulfillmentStatus ? ([{
          "$or": [
            {
              status: {
                $in: status
              }
            },
            {
              paymentStatus: {
                $in: paymentStatus
              }
            },
            {
              fulfillmentStatus: {
                $in: fulfillmentStatus
              }
            },
          ]
        }]) : [{}]
        ]
      })
      .sort({
        [sortBy]: sortOrder
      })
      .skip(page * limit)
      .limit(limit)
      .populate('customer')
      .exec()
  }

  getOrdersCount = (query) => {
    const { keyword = '', status, paymentStatus, fulfillmentStatus } = query;

    return this.OrderModel
      .find({
        $and: [{
          $or: [
            {
              orderNumber: {
                $regex: keyword,
                $options: 'i'
              }
            },
            {
              email: {
                $regex: keyword,
                $options: 'i'
              }
            },
          ],
        },
        ...status || paymentStatus || fulfillmentStatus ? ([{
          "$or": [
            {
              status: {
                $in: status
              }
            },
            {
              paymentStatus: {
                $in: paymentStatus
              }
            },
            {
              fulfillmentStatus: {
                $in: fulfillmentStatus
              }
            },
          ]
        }]) : [{}]
        ]
      })
      .count()
  }
}