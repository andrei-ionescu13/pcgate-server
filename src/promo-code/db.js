import { ObjectId } from 'mongodb';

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

export class PromoCodeDb {
  PromoCodeModel;

  constructor(PromoCodeModel) {
    this.PromoCodeModel = PromoCodeModel;
  }

  createPromoCode = (props) => this.PromoCodeModel.create(props);

  getPromoCode = (id) => this.PromoCodeModel.findOne({ _id: ObjectId(id) }).populate('products users').exec()

  getPromoCodeByCode = (code) => this.PromoCodeModel.findOne({ code }).populate('products users').exec()

  deletePromoCode = (id) => this.PromoCodeModel.remove({ _id: id });

  deleteMultiplePromoCodes = (ids) => this.PromoCodeModel.deleteMany({ _id: { $in: ids } });

  listPromoCodes = () => this.PromoCodeModel.find({});

  updatePromoCode = (id, props) => this.PromoCodeModel.findOneAndUpdate({ _id: ObjectId(id) }, { $set: props }, { new: true })

  searchPromoCodes = (query) => {
    const { keyword = '', sortBy = 'createdAt', sortOrder = 'asc', page, limit, status } = query;
    const intervalQuery = buildIntervalQuery(status);

    return this.PromoCodeModel
      .find({
        $and: [
          {
            code: {
              $regex: keyword,
              $options: 'i'
            }
          },
          intervalQuery
        ]
      })
      .sort({
        [sortBy]: sortOrder
      })
      .skip(page * limit)
      .limit(limit)
      .populate('products users')
      .exec()
  }

  getPromoCodesCount = (query) => {
    const { keyword = '', status } = query;
    const intervalQuery = buildIntervalQuery(status);

    return this.PromoCodeModel
      .find({
        $and: [
          {
            code: {
              $regex: keyword,
              $options: 'i'
            }
          },
          intervalQuery
        ]
      })
      .count()
  }

  // duplicatePromoCode = async (id) => {
  //   const article = await this.getPromoCode(id);
  //   let { _id, ...articleProps } = article._doc;
  //   articleProps.status = 'draft';
  //   const newPromoCode = await this.createPromoCode(articleProps)
  //   return newPromoCode
  // }


  removeProductFromPromoCodes = (productId) => this.PromoCodeModel.updateMany(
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