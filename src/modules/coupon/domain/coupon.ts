import { CouponCode } from './couponCode';
import { CouponType } from './couponType';
import { CouponUserSelection } from './couponUserSelection';
import { CouponValue } from './couponValue';
import { CouponProductSelection } from './couponProductSelection';

interface CouponProps {
  createdAt: Date;
  _id: string;
  code: CouponCode;
  userSelection: CouponUserSelection;
  products: string[];
  users: string[];
  type: CouponType;
  productSelection: CouponProductSelection;
  value: CouponValue;
  startDate: Date;
  endDate: Date | null;
  updatedAt: Date | null;
}

interface CreateCouponProps extends Omit<CouponProps, '_id' | 'createdAt' | 'updatedAt'> {}

export class Coupon {
  constructor(private props: CouponProps) {}

  public static reconstitute(props: CouponProps) {
    return new Coupon(props);
  }

  get isExpired() {
    return this.props.endDate && new Date(this.props.endDate).getTime() <= Date.now();
  }

  get _id() {
    return this.props._id;
  }

  get code() {
    return this.props.code;
  }

  get userSelection() {
    return this.props.userSelection;
  }

  get products() {
    return this.props.products;
  }

  get users() {
    return this.props.users;
  }

  get type() {
    return this.props.type;
  }

  get productSelection() {
    return this.props.productSelection;
  }

  get value() {
    return this.props.value;
  }

  get startDate() {
    return this.props.startDate;
  }

  get endDate() {
    return this.props.endDate;
  }

  get createdAt() {
    return this.props.createdAt;
  }

  get updatedAt() {
    return this.props.updatedAt;
  }
}
