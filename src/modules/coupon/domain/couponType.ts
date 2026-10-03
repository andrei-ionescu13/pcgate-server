import * as z from 'zod';
import { DomainValidationError } from '../../blog/article/domain/status';
import { ValueObject } from '../../../valueObject';
import { zodDomainValidationError } from '../../../zodErrors';

type CouponTypeValue = 'amount' | 'percentage';

export class CouponType extends ValueObject<{ value: CouponTypeValue }> {
  constructor(props: { value: CouponTypeValue }) {
    super(props);
  }

  public static reconstitute(type: CouponTypeValue): CouponType {
    return new CouponType({ value: type });
  }

  get value() {
    return this.props.value;
  }
}
