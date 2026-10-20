import { DomainValidationError } from '../blog/article/domain/status';
import { ProductDto, ProductMapper } from '../product/productMapper';
import { Discount } from './domain/discount';
import { DiscountTitle } from './domain/discountTitle';
import { DiscountType } from './domain/discountType';
import { DiscountValue } from './domain/discountValue';
import { DiscountDoc } from './model';

export interface DiscountDto {
  title: string;
  products: ProductDto[];
  type: string;
  value: number;
  startDate: Date;
  endDate: Date | null;
  _id: string;
}

export interface Discountpersistence {
  title: string;
  products: string[];
  type: 'amount' | 'percentage';
  value: number;
  startDate: Date;
  endDate: Date | null;
  _id: string;
}

export class DiscountMapper {
  public static toDomain(entity: DiscountDoc): Discount {
    const title = DiscountTitle.reconstitute(entity.title);
    const type = DiscountType.reconstitute(entity.type);
    const value = DiscountValue.reconstitute(entity.value);
    const discount = Discount.reconstitute({
      ...entity,
      title,
      type,
      value,
    });

    return discount;
  }

  public static toDomainList(docs: DiscountDoc[]): Discount[] {
    return docs.map((doc) => this.toDomain(doc));
  }

  static toDto(entity: any): DiscountDto {
    return {
      title: entity.title,
      products: ProductMapper.toDtoList(entity.products),
      type: entity.type,
      value: entity.value,
      startDate: entity.startDate,
      endDate: entity.endDate,
      _id: entity._id,
    };
  }

  static toDtoList(entities: any[]): DiscountDto[] {
    return entities.map((entity) => this.toDto(entity));
  }

  static topersistence(entity: Discount): Discountpersistence {
    return {
      title: entity.title.value,
      products: entity.products,
      type: entity.type.value,
      value: entity.value.value,
      startDate: entity.startDate,
      endDate: entity.endDate,
      _id: entity._id,
    };
  }
}
