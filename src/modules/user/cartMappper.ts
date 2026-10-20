import { Entity } from '../../entity';
import { CartLineItem } from './domain/cartLineItem';
import { Price } from '../orders/domain/price';
import { CartLineItemDto, CartLineItemMapper } from './cartLineItemMapper';
import { Cart } from './domain/cart';
import { CartDoc } from './model';

export interface CartDto {
  coupon: string | null;
  currency: string;
  discounts: string[];
  itemCount: number;
  items: CartLineItemDto[];
  originalTotalPrice: number;
  totalDiscount: number;
  totalPrice: number;
}

export class CartMapper {
  public static toDomain(doc: CartDoc, userId: string): Cart {
    const originalTotalPrice = Price.reconstitute(doc.originalTotalPrice);
    const totalDiscount = Price.reconstitute(doc.totalDiscount);
    const totalPrice = Price.reconstitute(doc.totalPrice);

    const lineItems = CartLineItemMapper.toDomainList(doc.items);
    const cart = Cart.reconstitute({
      coupon: doc.coupon,
      currency: doc.currency,
      discounts: doc.discounts,
      itemCount: doc.itemCount,
      items: lineItems,
      originalTotalPrice,
      totalDiscount,
      totalPrice,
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
      items: CartLineItemMapper.toDtoList(doc.items),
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
      items: CartLineItemMapper.domainToDtoList(entity.items),
      originalTotalPrice: entity.originalTotalPrice.value,
      totalDiscount: entity.totalDiscount.value,
      totalPrice: entity.totalPrice.value,
    };
  }
}
