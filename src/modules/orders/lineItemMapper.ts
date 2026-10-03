import { CouponDto, CouponMapper } from '../coupon/couponMapper';
import { DiscountDto, DiscountMapper } from '../discount/discountMapper';
import { Product } from '../product/domain/product';
import { ProductDto, ProductMapper } from '../product/productMapper';
import { LineItem } from './domain/lineItem';
import { Price } from './domain/price';
import { LineItemDoc } from './model';

export interface LineItemDto {
  _id: string;
  product: ProductDto;
  productId: string;
  finalLinePrice: number;
  finalPrice: number;
  originalPrice: number;
  originalLinePrice: number;
  quantity: number;
  coupon: CouponDto | null;
  discount: DiscountDto | null;
  couponId: string;
  discountId: string;
}

export class LineItemMapper {
  static toDomain(doc: LineItemDoc): LineItem {
    const product = ProductMapper.toDomain(doc.product);
    const finalPrice = Price.reconstitute(doc.finalPrice);
    const finalLinePrice = Price.reconstitute(doc.finalLinePrice);
    const originalPrice = Price.reconstitute(doc.originalPrice);
    const originalLinePrice = Price.reconstitute(doc.originalLinePrice);
    const quantity = Price.reconstitute(doc.quantity);

    let discount = null;
    if (doc.discount) {
      discount = DiscountMapper.toDomain(doc.discount);
    }

    let coupon = null;
    if (doc.discount) {
      coupon = CouponMapper.toDomain(doc.coupon);
    }

    const lineItem = LineItem.reconstitute({
      _id: doc._id,
      product: product,
      productId: doc.productId,
      finalLinePrice,
      finalPrice,
      originalPrice,
      originalLinePrice,
      quantity,
      coupon,
      couponId: doc.couponId,
      discount,
      discountId: doc.discountId,
    });

    return lineItem;
  }

  static toDomainList(docs: LineItemDoc[]): LineItem[] {
    return docs.map((doc) => LineItemMapper.toDomain(doc));
  }

  static toDto(doc: LineItemDoc): LineItemDto {
    return {
      _id: doc._id,
      product: ProductMapper.toDto(doc.product),
      finalLinePrice: doc.finalLinePrice,
      finalPrice: doc.finalPrice,
      originalPrice: doc.originalPrice,
      originalLinePrice: doc.originalLinePrice,
      quantity: doc.quantity,
      productId: doc.productId,
      coupon: doc.coupon ? CouponMapper.toDto(doc.coupon) : null,
      discount: doc.discount ? DiscountMapper.toDto(doc.discount) : null,
      discountId: doc.discountId,
      couponId: doc.couponId,
    };
  }

  static toDtoList(docs: LineItemDoc[]): LineItemDto[] {
    return docs.map((doc) => LineItemMapper.toDto(doc));
  }

  static domainToDto(entity: LineItem): LineItemDto {
    return {
      _id: entity._id,
      product: ProductMapper.domainToDto(entity.product),
      finalLinePrice: entity.finalLinePrice.value,
      finalPrice: entity.finalPrice.value,
      originalPrice: entity.originalPrice.value,
      originalLinePrice: entity.originalLinePrice.value,
      quantity: entity.quantity.value,
      productId: entity.productId,
      coupon: entity.coupon ? CouponMapper.toDto(entity.coupon) : null,
      discount: entity.discount ? DiscountMapper.toDto(entity.discount) : null,
      discountId: entity.discountId,
      couponId: entity.couponId,
    };
  }

  static domainToDtoList(entities: LineItem[]): LineItemDto[] {
    return entities.map((entity) => LineItemMapper.domainToDto(entity));
  }
}
