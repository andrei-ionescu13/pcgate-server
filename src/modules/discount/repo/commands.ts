import { Discount } from '../domain/discount';
import { DiscountMapper } from '../discountMapper';
import { DiscountDoc } from '../model';
import { Collection } from 'mongodb';

export interface DiscountCommandsRepoI {
  getActiveDiscountByProduct: (productId: string) => Promise<Discount | null>;
  getMultipleActiveDiscountsByProducts: (productIds: string[]) => Promise<Discount[]>;
}

export class DiscountCommandsRepo implements DiscountCommandsRepoI {
  constructor(private collection: Collection<DiscountDoc>) {}

  getActiveDiscountByProduct = async (productId: string): Promise<Discount | null> => {
    console.log(productId);
    const doc = await this.collection
      .aggregate<DiscountDoc>([
        {
          $match: {
            products: productId,
            startDate: { $lte: new Date() },
            $or: [{ endDate: null }, { endDate: { $gt: new Date() } }],
          },
        },
      ])
      .next();
    if (!doc) return null;

    return DiscountMapper.toDomain(doc);
  };

  getMultipleActiveDiscountsByProducts = async (productIds: string[]): Promise<Discount[]> => {
    const docs = await this.collection
      .aggregate<DiscountDoc>([
        {
          $match: {
            products: { $in: productIds },
            startDate: { $lte: new Date() },
            $or: [{ endDate: null }, { endDate: { $gt: new Date() } }],
          },
        },
      ])
      .toArray();

    return DiscountMapper.toDomainList(docs);
  };
}
