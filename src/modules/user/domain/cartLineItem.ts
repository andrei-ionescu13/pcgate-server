import * as z from 'zod';
import { Result } from '../../../result';
import { zodDomainValidationError } from '../../../zodErrors';
import { DomainValidationError } from '../../blog/article/domain/status';
import { Product } from '../../product/domain/product';
import { Coupon } from '../../coupon/domain/coupon';
import { Discount } from '../../discount/domain/discount';
import { v7 as uuid7 } from 'uuid';
import { Price } from '../../orders/domain/price';
import { Quantity } from '../../orders/domain/quantity';

interface CartLineItemProps {
  _id: string;
  product: string;
  price: Price;
  originalPrice: Price;
  linePrice: Price;
  originalLinePrice: Price;
  quantity: Quantity;
  coupon: string | null;
  discount: string | null;
  isPriceChanged: boolean;
  isQuantityChanged: boolean;
  isUnavailable: boolean;
}

interface CreateLineItemProps
  extends Omit<
    CartLineItemProps,
    '_id' | 'coupon' | 'hasPriceChanged' | 'hasQuantityChanged' | 'hasUnavailable'
  > {}

export class CartLineItem {
  constructor(private props: CartLineItemProps) {}

  static create(props: CreateLineItemProps): Result<CartLineItem, DomainValidationError> {
    const schema = z.object({
      product: z.uuidv7(),
      couponId: z.uuidv7().nullable(),
      discountId: z.uuidv7().nullable(),
    });

    const validation = schema.safeParse(props);
    if (validation.error) return Result.fail(zodDomainValidationError(validation.error));

    return Result.ok(
      new CartLineItem({
        ...props,
        _id: uuid7(),
        coupon: null,
        isPriceChanged: false,
        isQuantityChanged: false,
        isUnavailable: false,
      }),
    );
  }

  static reconstitute(
    props: Omit<CartLineItemProps, 'isPriceChanged' | 'isQuantityChanged' | 'isUnavailable'>,
  ): CartLineItem {
    return new CartLineItem({
      ...props,
      isPriceChanged: false,
      isQuantityChanged: false,
      isUnavailable: false,
    });
  }

  updateQuantity(quantity: Quantity, keysCount: number) {
    if (quantity.value > keysCount) {
      return Result.fail(new DomainValidationError('Quantity not allowed'));
    }

    this.quantity === quantity;

    const linePriceOrError = Price.create(this.props.linePrice.value * this.props.quantity.value);
    const originalLinePriceOrError = Price.create(
      this.props.originalLinePrice.value * this.props.quantity.value,
    );

    const combinedResult = Result.combine([linePriceOrError, originalLinePriceOrError]);
    if (combinedResult.isErr()) {
      return Result.fail(new DomainValidationError(combinedResult.error.message));
    }

    const linePrice = linePriceOrError.value;
    const originalLinePrice = originalLinePriceOrError.value;
    this.props.linePrice = linePrice;
    this.props.originalLinePrice = originalLinePrice;
  }

  public syncProduct(product: Product): Result<undefined, DomainValidationError> {
    if (product.isUnavailable) {
      this.props.isUnavailable = true;
    }

    if (this.props.price.value !== product.price.value) {
      this.props.isPriceChanged = true;
      this.props.price = product.price;
      this.props.originalPrice = product.originalPrice;
    }

    if (this.props.quantity.value > product.keys.length && !product.isUnavailable) {
      this.props.isQuantityChanged = true;

      const quantityOrError = Quantity.create(product.keys.length);
      if (quantityOrError.isErr()) {
        return Result.fail(new DomainValidationError(quantityOrError.error.message));
      }

      this.props.quantity = quantityOrError.value;
    }

    if (this.props.isPriceChanged || this.props.isQuantityChanged) {
      const linePriceOrError = Price.create(product.price.value * this.props.quantity.value);
      const originalLinePriceOrError = Price.create(
        product.originalPrice.value * this.props.quantity.value,
      );

      const combinedResult = Result.combine([linePriceOrError, originalLinePriceOrError]);
      if (combinedResult.isErr()) {
        return Result.fail(new DomainValidationError(combinedResult.error.message));
      }

      const linePrice = linePriceOrError.value;
      const originalLinePrice = originalLinePriceOrError.value;
      this.props.linePrice = linePrice;
      this.props.originalLinePrice = originalLinePrice;
      this.props.discount = product.discount;
    }

    return Result.ok();
  }

  public applyCoupon(coupon: Coupon): Result<undefined, DomainValidationError> {
    let priceValue: number;

    if (coupon.type.value === 'percentage') {
      priceValue = (this.originalPrice.value * (100 - coupon.value.value)) / 100;
    } else {
      priceValue = this.originalPrice.value - coupon.value.value;
    }

    const priceOrError = Price.create(priceValue);
    if (priceOrError.isErr()) {
      return Result.fail(new DomainValidationError(priceOrError.error.message));
    }

    this.props.originalPrice = this.props.price;
    this.props.price = priceOrError.value;
    const linePriceOrError = Price.create(this.props.price.value * this.props.quantity.value);
    const originalLinePriceOrError = Price.create(
      this.props.originalPrice.value * this.props.quantity.value,
    );

    const combinedResult = Result.combine([linePriceOrError, originalLinePriceOrError]);
    if (combinedResult.isErr()) {
      return Result.fail(new DomainValidationError(combinedResult.error.message));
    }

    const linePrice = linePriceOrError.value;
    const originalLinePrice = originalLinePriceOrError.value;
    this.props.linePrice = linePrice;
    this.props.originalLinePrice = originalLinePrice;
    this.props.coupon = coupon._id;

    return Result.ok();
  }

  convertPrices(
    exchangeRates: Record<string, number>,
    currency = 'USD',
  ): Result<undefined, DomainValidationError> {
    const rate = exchangeRates[currency];
    const priceOrError = Price.create(this.props.price.value * rate);
    const originalPriceOrError = Price.create(this.props.originalPrice.value * rate);
    const linePriceOrError = Price.create(this.props.linePrice.value * rate);
    const originalLinePriceOrError = Price.create(this.props.originalLinePrice.value * rate);
    const combinedResult = Result.combine([
      priceOrError,
      originalPriceOrError,
      linePriceOrError,
      originalLinePriceOrError,
    ]);

    if (combinedResult.error) {
      return Result.fail(new DomainValidationError(combinedResult.error.message));
    }

    this.props.price = priceOrError.value;
    this.props.originalPrice = originalPriceOrError.value;
    this.props.linePrice = linePriceOrError.value;
    this.props.originalLinePrice = originalLinePriceOrError.value;

    return Result.ok();
  }

  get _id() {
    return this.props._id;
  }

  get finalLinePrice() {
    return this.props.linePrice;
  }

  get finalPrice() {
    return this.props.price;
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

  get product() {
    return this.props.product;
  }

  get coupon() {
    return this.props.coupon;
  }

  get discount() {
    return this.props.discount;
  }

  get isPriceChanged() {
    return this.props.isPriceChanged;
  }

  get isQuantityChanged() {
    return this.props.isQuantityChanged;
  }

  get isUnavailable() {
    return this.props.isUnavailable;
  }

  get linePrice() {
    return this.props.linePrice;
  }

  get price() {
    return this.props.price;
  }
}
