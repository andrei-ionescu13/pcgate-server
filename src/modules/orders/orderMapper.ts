import { MappingValidationError } from '../blog/article/domain/status';
import { CartLineItemDto, CartLineItemMapper } from '../user/cartLineItemMapper';
import { OrderDoc } from './model';
import { Order } from './domain/order';
import { OrderFulfillmentStatus } from './domain/orderFulfillmentStatus';
import { OrderPaymentStatus } from './domain/orderPaymentStatus';
import { OrderStatus } from './domain/orderStatus';
import { Price } from './domain/price';
import { OrderLineItemDto, OrderLineItemMapper } from './OrderLineItemMapper';

type Status = 'open' | 'archived' | 'canceled';
type PaymentStatus = 'authorized' | 'paid' | 'pending' | 'refunded' | 'expired';
type FulfillmentStatus = 'fulfilled' | 'unfulfilled' | 'partially fulfilled';

export interface OrderDto {
  _id: string;
  status: Status;
  orderNumber: string;
  paymentStatus: PaymentStatus;
  fulfillmentStatus: FulfillmentStatus;
  customer: string;
  createdAt: Date;
  itemCount: number;
  totalPrice: number;
  totalDiscount: number;
  lineItems: OrderLineItemDto[];
}

export class OrderMapper {
  static toDomain(doc: OrderDoc): Order {
    const status = OrderStatus.reconstitute(doc.status);
    const paymentStatus = OrderPaymentStatus.reconstitute(doc.paymentStatus);
    const fulfillmentStatus = OrderFulfillmentStatus.reconstitute(doc.fulfillmentStatus);
    const lineItems = OrderLineItemMapper.toDomainList(doc.lineItems);
    const totalPrice = Price.reconstitute(doc.totalPrice);
    const totalDiscount = Price.reconstitute(doc.totalDiscount);

    const order = Order.reconstitute({
      _id: doc._id,
      status: status,
      orderNumber: doc.orderNumber,
      paymentStatus: paymentStatus,
      fulfillmentStatus: fulfillmentStatus,
      customer: doc.customer,
      createdAt: doc.createdAt,
      itemCount: doc.itemCount,
      totalPrice,
      totalDiscount,
      updatedAt: doc.updatedAt,
      lineItems: lineItems,
      currency: doc.currency,
      stripeId: doc.stripeId,
    });

    return order;
  }

  static toDto(doc: OrderDoc): OrderDto {
    return {
      _id: doc._id,
      status: doc.status,
      orderNumber: doc.orderNumber,
      paymentStatus: doc.paymentStatus,
      fulfillmentStatus: doc.fulfillmentStatus,
      customer: doc.customer,
      createdAt: doc.createdAt,
      itemCount: doc.itemCount,
      totalPrice: doc.totalPrice,
      totalDiscount: doc.totalDiscount,
      lineItems: OrderLineItemMapper.toDtoList(doc.lineItems),
    };
  }

  static toDtoList(docs: OrderDoc[]): OrderDto[] {
    return docs.map((doc) => OrderMapper.toDto(doc));
  }

  static toPersistence(entity: Order): OrderDoc {
    return {
      _id: entity._id,
      status: entity.status.value,
      orderNumber: entity.orderNumber,
      paymentStatus: entity.paymentStatus.value,
      fulfillmentStatus: entity.fulfillmentStatus.value,
      customer: entity.customer,
      createdAt: entity.createdAt,
      itemCount: entity.itemCount,
      totalPrice: entity.totalPrice.value,
      totalDiscount: entity.totalDiscount.value,
      lineItems: OrderLineItemMapper.toPersistenceList(entity.lineItems),
      updatedAt: entity.updatedAt,
      currency: entity.currency,
      stripeId: entity.stripeId,
    };
  }
}
