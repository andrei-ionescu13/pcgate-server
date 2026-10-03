import * as z from 'zod';
import { v7 as uuid7 } from 'uuid';
import { UserEmail } from './userEmail';
import { UserStatus } from './userStatus';
import { Asset } from '../../asset';
import { DomainValidationError } from '../../modules/blog/article/domain/status';
import { Result } from '../../Result';
import { zodDomainValidationError } from '../../zodErrors';
import { Cart } from './cart';

type UserPropsAuthProvider = 'credentials' | 'google';

interface UserProps {
  avatar: Asset | string;
  authProvider: UserPropsAuthProvider;
  email: UserEmail;
  passwordHash: string | null;
  createdAt: Date;
  status: UserStatus;
  updatedAt: Date | null;
  orders: string[];
  activeOrders: string[];
  ordersCount: number;
  totalSpend: number;
  reviews: string[];
  coupons: string[];
  couponsUsed: string[];
  _id: string;
  cart: Cart;
  wishlist: string[];
}

interface CreateUserProps
  extends Omit<
    UserProps,
    | 'createdAt'
    | 'updatedAt'
    | '_id'
    | 'orders'
    | 'activeOrders'
    | 'coupons'
    | 'ordersCount'
    | 'totalSpend'
    | 'reviews'
    | 'wishlist'
    | 'couponsUsed'
  > {}

export class User {
  constructor(private readonly props: UserProps) {}

  public static create(props: CreateUserProps): Result<User, DomainValidationError> {
    const schema = z.object({
      authProvider: z.enum(['credentials', 'google']),
      createdAt: z.date(),
      updatedAt: z.date(),
      orders: z.array(z.string()),
      activeOrders: z.array(z.string()),
      ordersCount: z.number(),
      totalSpend: z.number(),
      reviews: z.array(z.string()),
      passwordHash: z.string().nullable(),
    });

    const result = schema.safeParse(props);

    if (result.error) {
      return Result.fail(zodDomainValidationError(result.error));
    }

    return Result.ok(
      new User({
        ...props,
        createdAt: new Date(),
        updatedAt: null,
        _id: uuid7(),
        orders: [],
        activeOrders: [],
        coupons: [],
        ordersCount: 0,
        totalSpend: 0,
        reviews: [],
        wishlist: [],
        couponsUsed: [],
      }),
    );
  }

  public static reconstitute(props: UserProps) {
    return new User(props);
  }

  updatePasswordHash(passwordHash: string) {
    this.props.passwordHash = passwordHash;
  }

  removeCoupon = (couponId: string) => {
    this.props.coupons = this.props.coupons.filter((id) => id !== couponId);
  };

  addCoupon = (couponId: string) => {
    this.props.coupons = [...this.props.coupons, couponId];
  };

  removeReview = (reviewId: string): Result<undefined, DomainValidationError> => {
    const index = this.props.reviews.indexOf(reviewId);

    if (index === -1) {
      return Result.fail(new DomainValidationError('Review not found'));
    }

    this.props.reviews.slice(index, 1);
    return Result.ok();
  };

  removeProductFromWishlist(productId: string): Result<undefined, DomainValidationError> {
    const index = this.props.wishlist.indexOf(productId);

    if (index === -1) {
      return Result.fail(new DomainValidationError('Product not found'));
    }

    this.props.wishlist.slice(index, 1);
    return Result.ok();
  }

  addProductToWishlist(productId: string): Result<undefined, DomainValidationError> {
    if (this.props.wishlist.includes(productId)) {
      return Result.fail(new DomainValidationError('Product already in wishlist'));
    }

    this.props.wishlist.push(productId);
    return Result.ok();
  }

  updateAvatar(avatar: Asset) {
    this.props.avatar = avatar;
  }

  updateCart(cart: Cart) {
    this.props.cart = cart;
  }

  get email() {
    return this.props.email;
  }

  get password() {
    return this.props.passwordHash;
  }

  get createdAt() {
    return this.props.createdAt;
  }

  get status() {
    return this.props.status;
  }

  get updatedAt() {
    return this.props.updatedAt;
  }

  get orders() {
    return this.props.orders;
  }

  get activeOrders() {
    return this.props.activeOrders;
  }

  get ordersCount() {
    return this.props.ordersCount;
  }

  get totalSpend() {
    return this.props.totalSpend;
  }

  get reviews() {
    return this.props.reviews;
  }

  get coupons() {
    return this.props.coupons;
  }

  get cart() {
    return this.props.cart;
  }

  get _id() {
    return this.props._id;
  }

  get avatar() {
    return this.props.avatar;
  }

  get couponsUsed() {
    return this.props.couponsUsed;
  }
}
