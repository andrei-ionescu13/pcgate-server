import { ObjectId } from 'mongodb';
import { Model } from 'mongoose';
import { Promocode } from './model';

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

export class PromocodeRepo {
  constructor(private PromoCodeModel: Model<Promocode>) {}

  createPromoCode = (props) => this.PromoCodeModel.create(props);

  getPromoCode = (id) =>
    this.PromoCodeModel.findOne({ _id: new ObjectId(id) })
      .populate('products users')
      .exec();

  getPromoCodeByCode = (code) =>
    this.PromoCodeModel.findOne({ code }).populate('products users').exec();

  deletePromoCode = (id) => this.PromoCodeModel.deleteOne({ _id: id });

  deleteMultiplePromoCodes = (ids) => this.PromoCodeModel.deleteMany({ _id: { $in: ids } });

  listPromoCodes = () => this.PromoCodeModel.find({});

  updatePromoCode = (id, props) =>
    this.PromoCodeModel.findOneAndUpdate({ _id: new ObjectId(id) }, { $set: props }, { new: true });

  searchPromoCodes = (query) => {
    const { keyword = '', sortBy = 'createdAt', sortOrder = 'asc', page, limit, status } = query;
    const intervalQuery = buildIntervalQuery(status);

    return this.PromoCodeModel.find({
      $and: [
        {
          code: {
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
      .populate('products users')
      .exec();
  };

  getPromoCodesCount = (query) => {
    const { keyword = '', status } = query;
    const intervalQuery = buildIntervalQuery(status);

    return this.PromoCodeModel.find({
      $and: [
        {
          code: {
            $regex: keyword,
            $options: 'i',
          },
        },
        intervalQuery,
      ],
    }).count();
  };

  removeProductFromPromoCodes = (productId) =>
    this.PromoCodeModel.updateMany(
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
