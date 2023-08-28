//@ts-nocheck
import { ObjectId } from 'mongodb';

const buildIntervalQuery = (status) => {
  if (status === 'expired') {
    return {
      endDate: {
        $exists: true,
        $ne: null,
        $lte: Date.now(),
      },
    };
  }

  if (status === 'active') {
    return {
      startDate: {
        $lte: Date.now(),
      },
    };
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
                $ne: null,
              },
            },
            {
              startDate: {
                $gt: Date.now(),
              },
            },
          ],
        },
        {
          $and: [
            {
              endDate: null,
            },
            {
              startDate: {
                $gt: Date.now(),
              },
            },
          ],
        },
      ],
    };
  }

  return {};
};

export class DiscountDb {
  DiscountModel;

  constructor(DiscountModel) {
    this.DiscountModel = DiscountModel;
  }

  createDiscount = (props) => this.DiscountModel.create(props);

  getDiscount = (id) =>
    this.DiscountModel.findOne({ _id: ObjectId(id) })
      .populate('products')
      .exec();

  deleteDiscount = (id) => this.DiscountModel.remove({ _id: id });

  deleteMultipleDiscounts = (ids) => this.DiscountModel.deleteMany({ _id: { $in: ids } });

  listDiscounts = () => this.DiscountModel.find({});

  updateDiscount = (id, props) =>
    this.DiscountModel.findOneAndUpdate({ _id: ObjectId(id) }, { $set: props }, { new: true });

  searchDiscounts = (query) => {
    const { keyword = '', sortBy = 'createdAt', sortOrder = 'asc', page, limit, status } = query;
    const intervalQuery = buildIntervalQuery(status);

    return this.DiscountModel.find({
      $and: [
        {
          title: {
            $regex: keyword,
            $options: 'i',
          },
        },
        intervalQuery,
      ],
    })
      .sort({
        [sortBy]: sortOrder,
      })
      .skip(page * limit)
      .limit(limit)
      .populate('products')
      .exec();
  };

  getDiscountsCount = (query) => {
    const { keyword = '', status } = query;
    const intervalQuery = buildIntervalQuery(status);

    return this.DiscountModel.find({
      $and: [
        {
          title: {
            $regex: keyword,
            $options: 'i',
          },
        },
        intervalQuery,
      ],
    }).count();
  };

  // duplicateDiscount = async (id) => {
  //   const article = await this.getDiscount(id);
  //   let { _id, ...articleProps } = article._doc;
  //   articleProps.status = 'draft';
  //   const newDiscount = await this.createDiscount(articleProps)
  //   return newDiscount
  // }

  removeProductFromDiscounts = (productId) =>
    this.DiscountModel.updateMany(
      { products: productId },
      {
        $pull: {
          products: productId,
        },
      },
      {
        new: true,
      },
    ).exec();
}
