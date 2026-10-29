import { Entity } from '../../entity';
import { CartLineItem } from './domain/cartLineItem';
import { Price } from '../orders/domain/price';
import { CartLineItemDto, CartLineItemMapper } from './cartLineItemMapper';
import { Cart } from './domain/cart';
import { CartDoc, CartPopulatedDoc } from './model';
import { Product } from '../product/domain/product';
import { ProductDto } from '../product/productMapper';

export interface CartDto {
  coupon: string | null;
  discounts: string[];
  itemCount: number;
  items: CartLineItemDto[];
  originalTotalPrice: number;
  totalDiscount: number;
  totalPrice: number;
  hasPriceChanged?: boolean;
  hasQuantityChanged?: boolean;
  hasUnavailable?: boolean;
}

export class CartMapper {
  public static toDomain(doc: CartDoc, userId: string): Cart {
    const originalTotalPrice = Price.reconstitute(doc.originalTotalPrice);
    const totalDiscount = Price.reconstitute(doc.totalDiscount);
    const totalPrice = Price.reconstitute(doc.totalPrice);

    const lineItems = CartLineItemMapper.toDomainList(doc.items);
    const cart = Cart.reconstitute({
      coupon: doc.coupon,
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

  public static toDto(doc: CartPopulatedDoc): CartDto {
    return {
      coupon: doc.coupon,
      discounts: doc.discounts,
      itemCount: doc.itemCount,
      items: CartLineItemMapper.toDtoList(doc.items),
      originalTotalPrice: doc.originalTotalPrice,
      totalDiscount: doc.totalDiscount,
      totalPrice: doc.totalPrice,
    };
  }

  public static domainToDto(entity: Cart, products: ProductDto[]): CartDto {
    return {
      coupon: entity.coupon,
      discounts: entity.discounts,
      itemCount: entity.itemCount,
      items: CartLineItemMapper.domainToDtoList(entity.items, products),
      originalTotalPrice: entity.originalTotalPrice.value,
      totalDiscount: entity.totalDiscount.value,
      totalPrice: entity.totalPrice.value,
      hasPriceChanged: entity.hasPriceChanged,
      hasQuantityChanged: entity.hasQuantityChanged,
      hasUnavailable: entity.hasUnavailable,
    };
  }

  static toPersistence(entity: Cart): CartDoc {
    return {
      coupon: entity.coupon,
      discounts: entity.discounts,
      itemCount: entity.itemCount,
      items: CartLineItemMapper.toPersistenceList(entity.items),
      originalTotalPrice: entity.originalTotalPrice.value,
      totalDiscount: entity.totalDiscount.value,
      totalPrice: entity.totalPrice.value,
    };
  }
}
