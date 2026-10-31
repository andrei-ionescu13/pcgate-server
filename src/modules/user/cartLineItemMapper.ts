import { CartLineItem } from './domain/cartLineItem';
import { Price } from '../orders/domain/price';
import { CartLineItemDoc, CartLineItemPopulatedDoc } from './model';
import { ProductDto, ProductMapper } from '../product/productMapper';
import { ProductPopulatedDoc } from '../product/model';
import { Product } from '../product/domain/product';

export interface CartLineItemDto {
  _id: string;
  product: ProductDto;
  finalLinePrice: number;
  finalPrice: number;
  originalPrice: number;
  originalLinePrice: number;
  quantity: number;
  coupon: string | null;
  discount: string | null;
  isUnavailable?: boolean;
  isPriceChanged?: boolean;
  isQuantityChanged?: boolean;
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

  static toDto(doc: CartLineItemPopulatedDoc): CartLineItemDto {
    return {
      _id: doc._id,
      product: ProductMapper.toDto(doc.product),
      finalLinePrice: doc.finalLinePrice,
      finalPrice: doc.finalPrice,
      originalPrice: doc.originalPrice,
      originalLinePrice: doc.originalLinePrice,
      quantity: doc.quantity,
      coupon: doc.coupon,
      discount: doc.discount,
    };
  }

  static toDtoList(docs: CartLineItemPopulatedDoc[]): CartLineItemDto[] {
    return docs.map((doc) => CartLineItemMapper.toDto(doc));
  }

  static domainToDto(entity: CartLineItem, productDto: ProductDto): CartLineItemDto {
    return {
      _id: entity._id,
      product: productDto,
      finalLinePrice: entity.finalLinePrice.value,
      finalPrice: entity.finalPrice.value,
      originalPrice: entity.originalPrice.value,
      originalLinePrice: entity.originalLinePrice.value,
      quantity: entity.quantity.value,
      discount: entity.discount,
      coupon: entity.coupon,
      isUnavailable: entity.isUnavailable,
      isPriceChanged: entity.isPriceChanged,
      isQuantityChanged: entity.isQuantityChanged,
    };
  }

  static domainToDtoList(entities: CartLineItem[], productDtos: ProductDto[]): CartLineItemDto[] {
    return entities.map((entity, index) =>
      CartLineItemMapper.domainToDto(entity, productDtos[index]),
    );
  }

  static toPersistence(entity: CartLineItem): CartLineItemDoc {
    return {
      _id: entity._id,
      coupon: entity.coupon,
      discount: entity.discount,
      finalLinePrice: entity.finalLinePrice.value,
      finalPrice: entity.finalPrice.value,
      originalLinePrice: entity.originalLinePrice.value,
      originalPrice: entity.originalPrice.value,
      product: entity.product,
      quantity: entity.quantity.value,
    };
  }

  static toPersistenceList(entities: CartLineItem[]): CartLineItemDoc[] {
    return entities.map((entity) => CartLineItemMapper.toPersistence(entity));
  }
}
