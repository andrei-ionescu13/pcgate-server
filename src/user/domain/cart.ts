import { Entity } from '../../entity';
import { DomainValidationError } from '../../modules/blog/article/domain/status';
import { LineItem } from '../../modules/orders/domain/lineItem';
import { Price } from '../../modules/orders/domain/price';
import { Product } from '../../modules/product/domain/product';
import { Result } from '../../Result';
import { zodDomainValidationError } from '../../zodErrors';
import * as z from 'zod';

interface CartProps {
  coupon: string | null;
  currency: string;
  discounts: string[];
  itemCount: number;
  items: LineItem[];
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
        coupon: null,
        discounts: [],
        itemCount: 0,
        hasPriceChanged: false,
        hasQuantityChanged: false,
        hasUnavailable: false,
      }),
    );
  }

  public static reconstitute(props: CartProps) {
    return new Cart(props);
  }

  public removeCoupon() {
    this.props.coupon = null;
  }

  public removeItem(id: string) {
    const index = this.props.items.findIndex((item) => item._id === id);
    if (index === -1) {
      return Result.fail(new DomainValidationError('Item not found'));
    }

    this.props.items.slice(index, 1);
    return Result.ok();
  }

  public addItem(item: LineItem) {
    const exists = this.props.items.some((_item) => _item._id === item._id);
    if (exists) {
      return Result.fail(new DomainValidationError('Item already in the cart'));
    }

    this.props.items.push(item);
    return Result.ok();
  }

  public addCoupon(couponId: string): Result<undefined, DomainValidationError> {
    if (this.props.coupon) {
      return Result.fail(new DomainValidationError('Cart already has coupon applied'));
    }

    this.props.coupon = couponId;
    return Result.ok();
  }

  public getItemByProduct(productId: string) {
    return this.props.items.find((item) => item.productId === productId);
  }

  public updateCartProducts(products: Product[]) {
    let hasPriceChanged = false;
    let hasQuantityChanged = false;
    let hasUnavailable = false;

    for (let index = 0; index < this.props.items.length; index++) {
      const product = products.find((product) => product._id === this.props.items[index]._id);

      if (product.keys.length === 0) {
        if (!hasUnavailable) {
          hasUnavailable = true;
          this.props.items[index].isUnavailable = true;
        }
      }

      if (this.props.items[index].product.price !== product.price) {
        if (!hasPriceChanged) {
          hasPriceChanged = true;
        }

        this.props.items[index].hasPriceChanged =
          this.props.items[index].product.price !== product.price;
      }

      if (this.props.items[index].quantity.value > product.keys.length && product.keys.length) {
        if (!hasQuantityChanged) {
          hasQuantityChanged = true;
        }

        this.props.items[index].hasQuantityChanged = true;
        this.props.items[index].quantity = product.keys.length;
      }

      this.props.items[index].product = product;
      this.props.items[index].maxQuantity = product.keys.length;
    }

    return updatedCart;
  }

  get coupon() {
    return this.props.coupon;
  }

  get currency() {
    return this.props.currency;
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
}
