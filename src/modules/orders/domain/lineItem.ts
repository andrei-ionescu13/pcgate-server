import * as z from 'zod';
import { Result } from '../../../Result';
import { zodDomainValidationError } from '../../../zodErrors';
import { DomainValidationError } from '../../blog/article/domain/status';
import { Product } from '../../product/domain/product';
import { Coupon } from '../../coupon/domain/coupon';
import { Discount } from '../../discount/domain/discount';
import { v7 as uuid7 } from 'uuid';
import { Price } from './price';
import { Quantity } from './quantity';

interface LineItemProps {
  _id: string;
  product: Product;
  productId: string;
  finalLinePrice: Price;
  finalPrice: Price;
  originalPrice: Price;
  originalLinePrice: Price;
  quantity: Quantity;
  couponId: string | null;
  coupon: Coupon | null;
  discountId: string | null;
  discount: Discount | null;
  hasPriceChanged: boolean;
  hasQuantityChanged: boolean;
  hasUnavailable: boolean;
}

interface CreateLineItemProps
  extends Omit<
    LineItemProps,
    '_id' | 'couponId' | 'coupon' | 'hasPriceChanged' | 'hasQuantityChanged' | 'hasUnavailable'
  > {}

export class LineItem {
  constructor(private props: LineItemProps) {}

  static create(props: CreateLineItemProps): Result<LineItem, DomainValidationError> {
    const schema = z.object({
      productId: z.uuidv7(),
      couponId: z.uuidv7().nullable(),
      discountId: z.uuidv7().nullable(),
    });

    const validation = schema.safeParse(props);
    if (validation.error) return Result.fail(zodDomainValidationError(validation.error));

    return Result.ok(
      new LineItem({
        ...props,
        _id: uuid7(),
        couponId: null,
        coupon: null,
        hasPriceChanged: false,
        hasQuantityChanged: false,
        hasUnavailable: false,
      }),
    );
  }

  static reconstitute(props: LineItemProps): LineItem {
    return new LineItem(props);
  }

  updateQuantity(quantity: Quantity) {
    this.quantity === quantity;
  }

  get _id() {
    return this.props._id;
  }

  get product() {
    return this.props.product;
  }

  get finalLinePrice() {
    return this.props.finalLinePrice;
  }

  get finalPrice() {
    return this.props.finalPrice;
  }

  get originalPrice() {
    return this.props.originalPrice;
  }

  get originalLinePrice() {
    return this.props.originalLinePrice;
  }

  get quantity() {
    return this.props.quantity;
  }

  get productId() {
    return this.props.productId;
  }

  get couponId() {
    return this.props.couponId;
  }

  get coupon() {
    return this.props.coupon;
  }

  get discountId() {
    return this.props.discountId;
  }

  get discount() {
    return this.props.discount;
  }
}
