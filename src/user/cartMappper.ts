import { Entity } from '../entity';
import { LineItem } from '../modules/orders/domain/lineItem';
import { LineItemDto, LineItemMapper } from '../modules/orders/lineItemMapper';
import { Cart } from './domain/cart';
import { CartDoc } from './model';

export interface CartDto {
  coupon: string | null;
  currency: string;
  discounts: string[];
  itemCount: number;
  items: LineItemDto[];
  originalTotalPrice: number;
  totalDiscount: number;
  totalPrice: number;
}

export class CartMapper {
  public static toDomain(doc: CartDoc, userId: string): Cart {
    const lineItems = LineItemMapper.toDomainList(doc.items);
    const cart = Cart.reconstitute({
      coupon: doc.coupon,
      currency: doc.currency,
      discounts: doc.discounts,
      itemCount: doc.itemCount,
      items: lineItems,
      originalTotalPrice: doc.originalTotalPrice,
      totalDiscount: doc.totalDiscount,
      totalPrice: doc.totalPrice,
      userId,
    });

    return cart;
  }

  public static toDto(doc: CartDoc): CartDto {
    return {
      coupon: doc.coupon,
      currency: doc.currency,
      discounts: doc.discounts,
      itemCount: doc.itemCount,
      items: LineItemMapper.toDtoList(doc.items),
      originalTotalPrice: doc.originalTotalPrice,
      totalDiscount: doc.totalDiscount,
      totalPrice: doc.totalPrice,
    };
  }

  public static domainToDto(entity: Cart): CartDto {
    return {
      coupon: entity.coupon,
      currency: entity.currency,
      discounts: entity.discounts,
      itemCount: entity.itemCount,
      items: LineItemMapper.domainToDtoList(entity.items),
      originalTotalPrice: entity.originalTotalPrice,
      totalDiscount: entity.totalDiscount,
      totalPrice: entity.totalPrice,
    };
  }
}
