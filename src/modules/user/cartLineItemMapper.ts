import { CouponDto, CouponMapper } from '../coupon/couponMapper';
import { DiscountDto, DiscountMapper } from '../discount/discountMapper';
import { Product } from '../product/domain/product';
import { ProductDto, ProductMapper } from '../product/productMapper';
import { CartLineItem } from './domain/cartLineItem';
import { Price } from '../orders/domain/price';
import { OrderLineItemDoc } from '../orders/model';
import { CartLineItemDoc } from './model';

export interface CartLineItemDto {
  _id: string;
  product: string;
  finalLinePrice: number;
  finalPrice: number;
  originalPrice: number;
  originalLinePrice: number;
  quantity: number;
  coupon: string | null;
  discount: string | null;
}

export class CartLineItemMapper {
  static toDomain(doc: CartLineItemDoc): CartLineItem {
    const finalPrice = Price.reconstitute(doc.finalPrice);
    const finalLinePrice = Price.reconstitute(doc.finalLinePrice);
    const originalPrice = Price.reconstitute(doc.originalPrice);
    const originalLinePrice = Price.reconstitute(doc.originalLinePrice);
    const quantity = Price.reconstitute(doc.quantity);

    const lineItem = CartLineItem.reconstitute({
      _id: doc._id,
      product: doc.product,
      linePrice: finalLinePrice,
      price: finalPrice,
      originalPrice,
      originalLinePrice,
      quantity,
      coupon: doc.coupon,
      discount: doc.discount,
    });

    return lineItem;
  }

  static toDomainList(docs: CartLineItemDoc[]): CartLineItem[] {
    return docs.map((doc) => CartLineItemMapper.toDomain(doc));
  }

  static toDto(doc: OrderLineItemDoc): CartLineItemDto {
    return {
      _id: doc._id,
      product: doc.product,
      finalLinePrice: doc.finalLinePrice,
      finalPrice: doc.finalPrice,
      originalPrice: doc.originalPrice,
      originalLinePrice: doc.originalLinePrice,
      quantity: doc.quantity,
      coupon: doc.coupon,
      discount: doc.discount,
    };
  }

  static toDtoList(docs: OrderLineItemDoc[]): CartLineItemDto[] {
    return docs.map((doc) => CartLineItemMapper.toDto(doc));
  }

  static domainToDto(entity: CartLineItem): CartLineItemDto {
    return {
      _id: entity._id,
      product: entity.product,
      finalLinePrice: entity.finalLinePrice.value,
      finalPrice: entity.finalPrice.value,
      originalPrice: entity.originalPrice.value,
      originalLinePrice: entity.originalLinePrice.value,
      quantity: entity.quantity.value,
      discount: entity.discount,
      coupon: entity.coupon,
    };
  }

  static domainToDtoList(entities: CartLineItem[]): CartLineItemDto[] {
    return entities.map((entity) => CartLineItemMapper.domainToDto(entity));
  }
}
