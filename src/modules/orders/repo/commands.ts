import { Collection } from 'mongodb';
import { Order } from '../domain/order';
import { OrderDoc } from '../model';
import { OrderMapper } from '../orderMapper';

export interface OrderCommandsRepoI {
  save: (key: Order) => Promise<void>;
  getOrderByStripeId: (stripeId: string) => Promise<Order | null>;
}

export class OrderCommandsRepo implements OrderCommandsRepoI {
  constructor(private collection: Collection<OrderDoc>) {}

  async save(key: Order): Promise<void> {
    const persistence = OrderMapper.toPersistence(key);
    await this.collection.updateOne({ _id: key._id }, { $set: persistence }, { upsert: true });
  }

  async getOrderByStripeId(stripeId: string) {
    const doc = await this.collection.findOne({ stripeId });
    if (!doc) return null;

    return OrderMapper.toDomain(doc);
  }
}
