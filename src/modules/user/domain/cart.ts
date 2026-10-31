import { Entity } from '../../../entity';
import { DomainValidationError } from '../../blog/article/domain/status';
import { Coupon } from '../../coupon/domain/coupon';
import { CartLineItem } from './cartLineItem';
import { Price } from '../../orders/domain/price';
import { Product } from '../../product/domain/product';
import { Result } from '../../../result';
import { zodDomainValidationError } from '../../../zodErrors';
import * as z from 'zod';
import { User } from './user';
import { DomainError } from '../../../domainError';

export namespace ApplyCouponErrors {
  export class CouponAlreadyApplied extends DomainError {
    constructor() {
      super('A coupon is already applied');
    }
  }

  export class CouponExpired extends DomainError {
    constructor() {
      super('Promo code expired');
    }
  }

  export class CouponAlreadyUsed extends DomainError {
    constructor() {
      super('Coupon already used');
    }
  }

  export class CouponNotapplicable extends DomainError {
    constructor() {
      super('Coupon not applicable');
    }
  }
}

interface CartProps {
  coupon: string | null;
  discounts: string[];
  itemCount: number;
  items: CartLineItem[];
  originalTotalPrice: Price;
  totalDiscount: Price;
  totalPrice: Price;
  userId: string;
  hasPriceChanged: boolean;
  hasQuantityChanged: boolean;
  hasUnavailable: boolean;
}

interface CreateCartProps
  extends Omit<
    CartProps,
    | '_id'
    | 'coupon'
    | 'discounts'
    | 'itemCount'
    | 'hasPriceChanged'
    | 'hasQuantityChanged'
    | 'hasUnavailable'
    | 'items'
  > {}

export class Cart extends Entity<CartProps> {
  constructor(props: CartProps) {
    super(props);
  }

  public static create(props: CreateCartProps) {
    const schema = z.object({
      userId: z.uuidv7(),
    });

    const validation = schema.safeParse(props);
    if (validation.error) {
      return Result.fail(zodDomainValidationError(validation.error));
    }

    return Result.ok(
      new Cart({
        ...props,
        items: [],
        coupon: null,
        discounts: [],
        itemCount: 0,
        hasPriceChanged: false,
        hasQuantityChanged: false,
        hasUnavailable: false,
      }),
    );
  }

  public static createDefault(userId: string) {
    return new Cart({
      userId,
      items: [],
      coupon: null,
      discounts: [],
      itemCount: 0,
      hasPriceChanged: false,
      hasQuantityChanged: false,
      hasUnavailable: false,
      originalTotalPrice: Price.createUnsafe(0),
      totalDiscount: Price.createUnsafe(0),
      totalPrice: Price.createUnsafe(0),
    });
  }

  public static reconstitute(
    props: Omit<CartProps, 'hasPriceChanged' | 'hasQuantityChanged' | 'hasUnavailable'>,
  ) {
    return new Cart({
      ...props,
      hasPriceChanged: false,
      hasQuantityChanged: false,
      hasUnavailable: false,
    });
  }

  public removeItem(id: string) {
    const index = this.props.items.findIndex((item) => item._id === id);
    if (index === -1) {
      return Result.fail(new DomainValidationError('Item not found'));
    }

    this.props.items.splice(index, 1);
    this.calculateCart();

    return Result.ok();
  }

  public addItem(item: CartLineItem) {
    const exists = this.props.items.some((_item) => _item._id === item._id);
    if (exists) {
      return Result.fail(new DomainValidationError('Item already in the cart'));
    }

    this.props.items.push(item);
    this.calculateCart();

    return Result.ok();
  }

  public getItemByProduct(productId: string) {
    return this.props.items.find((item) => item.product === productId);
  }

  public syncProducts(products: Product[]) {
    for (const item of this.props.items) {
      const product = products.find((product) => product._id === item.product);
      item.syncProduct(product);

      if (!this.props.hasUnavailable && item.isUnavailable) {
        this.props.hasUnavailable = true;
      }

      if (!this.props.hasPriceChanged && item.isPriceChanged) {
        this.props.hasPriceChanged = true;
      }

      if (!this.props.hasQuantityChanged && item.isQuantityChanged) {
        this.props.hasQuantityChanged = true;
      }
    }

    this.calculateCart();
  }

  public calculateCart() {
    // coupon should already be applied if it's the case
    this.props.itemCount = this.props.items.reduce((acc, item) => {
      acc += item.quantity.value;
      return acc;
    }, 0);

    const originalTotalPriceValue = this.props.items.reduce((acc, item) => {
      acc += item.isUnavailable ? 0 : item.originalLinePrice.value;
      return acc;
    }, 0);
    const totalPriceValue = this.props.items.reduce((acc, item) => {
      acc += item.isUnavailable ? 0 : item.finalLinePrice.value;
      return acc;
    }, 0);

    const originalTotalPriceOrError = Price.create(originalTotalPriceValue);
    const totalPriceOrError = Price.create(totalPriceValue);
    const combinedResult = Result.combine([originalTotalPriceOrError, totalPriceOrError]);
    if (combinedResult.isErr()) {
      return Result.fail(new DomainValidationError(combinedResult.error.message));
    }

    const originalTotalPrice = originalTotalPriceOrError.value;
    const totalPrice = totalPriceOrError.value;
    this.props.originalTotalPrice = originalTotalPrice;
    this.props.totalPrice = totalPrice;

    const totalDiscountOrError = Price.create(
      this.props.originalTotalPrice.value - this.props.totalPrice.value,
    );
    if (totalDiscountOrError.isErr()) {
      return Result.fail(new DomainValidationError(totalDiscountOrError.error.message));
    }

    this.props.discounts = this.props.items
      .filter((item) => item.discount)
      .map((item) => item.discount);
  }

  applyCoupon(coupon: Coupon, user: User) {
    if (this.coupon) {
      return Result.fail(new ApplyCouponErrors.CouponAlreadyApplied());
    }

    if (coupon.isExpired) {
      return Result.fail(new ApplyCouponErrors.CouponExpired());
    }

    let isUsed = false;
    for (let index = 0; index < user.couponsUsed.length; index++) {
      if (user.couponsUsed[index] === coupon._id) {
        isUsed = true;
        break;
      }
    }

    if (isUsed) {
      return Result.fail(new ApplyCouponErrors.CouponAlreadyUsed());
    }

    let userHascoupon = false;
    if (coupon.userSelection.value === 'selected') {
      for (let index = 0; index < user.coupons.length; index++) {
        if (user.coupons[index] === coupon._id) {
          userHascoupon = true;
          break;
        }
      }
    }

    if (!userHascoupon) {
      return Result.fail(new ApplyCouponErrors.CouponNotapplicable());
    }

    let productHascoupon = false;
    if (coupon.productSelection.value === 'selected') {
      for (let index = 0; index < this.items.length; index++) {
        if (coupon.products.includes(this.items[index].product)) {
          productHascoupon = true;
          break;
        }
      }
    }

    if (!productHascoupon) {
      return Result.fail(new ApplyCouponErrors.CouponNotapplicable());
    }

    let totalPriceValue: number;

    if (coupon.productSelection.value === 'general') {
      if (coupon.type.value === 'percentage') {
        totalPriceValue = (this.totalPrice.value * (100 - coupon.value.value)) / 100;
      } else {
        totalPriceValue = this.totalPrice.value - coupon.value.value;
      }

      const totalPriceOrError = Price.create(totalPriceValue);
      if (totalPriceOrError.isErr()) {
        return Result.fail(new DomainValidationError(totalPriceOrError.error.message));
      }

      this.props.totalPrice = totalPriceOrError.value;
      this.props.coupon = coupon._id;
    } else if (coupon.productSelection.value === 'selected') {
      const item = this.props.items.find((item) => coupon.products.includes(item.product));
      item.applyCoupon(coupon);
    }

    this.calculateCart();
  }

  public removeCoupon(products: Product[]) {
    this.props.coupon = null;
    this.syncProducts(products);
    this.calculateCart();
  }

  convertPrices(rate = 1): Result<undefined, DomainValidationError> {
    const originalTotalPriceOrError = Price.create(this.props.originalTotalPrice.value * rate);
    const totalDiscountOrError = Price.create(this.props.totalDiscount.value * rate);
    const totalPriceOrError = Price.create(this.props.totalPrice.value * rate);
    const itemsConversionResults = this.props.items.map((item) => item.convertPrices(rate));
    const combinedResult = Result.combine([
      originalTotalPriceOrError,
      totalDiscountOrError,
      totalPriceOrError,
      ...itemsConversionResults,
    ]);

    console.log(combinedResult);
    if (combinedResult.error) {
      return Result.fail(new DomainValidationError(combinedResult.error.message));
    }

    this.props.originalTotalPrice = originalTotalPriceOrError.value;
    this.props.totalDiscount = totalDiscountOrError.value;
    this.props.totalPrice = totalPriceOrError.value;

    return Result.ok();
  }

  public reset() {
    const zeroPriceOrError = Price.create(0);

    if (zeroPriceOrError.isErr()) {
      return Result.fail(new DomainValidationError(zeroPriceOrError.error.message));
    }

    const zeroPrice = zeroPriceOrError.value;

    this.props.coupon = null;
    this.props.discounts = [];
    this.props.items = [];
    this.props.itemCount = 0;

    this.props.originalTotalPrice = zeroPrice;
    this.props.totalDiscount = zeroPrice;
    this.props.totalPrice = zeroPrice;

    this.props.hasPriceChanged = false;
    this.props.hasQuantityChanged = false;
    this.props.hasUnavailable = false;

    return Result.ok();
  }

  get coupon() {
    return this.props.coupon;
  }

  get discounts() {
    return this.props.discounts;
  }

  get itemCount() {
    return this.props.itemCount;
  }

  get items() {
    return this.props.items;
  }

  get originalTotalPrice() {
    return this.props.originalTotalPrice;
  }

  get totalDiscount() {
    return this.props.totalDiscount;
  }

  get totalPrice() {
    return this.props.totalPrice;
  }

  get userId() {
    return this.props.userId;
  }

  get hasPriceChanged() {
    return this.props.hasPriceChanged;
  }

  get hasQuantityChanged() {
    return this.props.hasQuantityChanged;
  }

  get hasUnavailable() {
    return this.props.hasUnavailable;
  }
}
