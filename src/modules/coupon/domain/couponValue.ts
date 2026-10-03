import * as z from 'zod';
import { DomainValidationError } from '../../blog/article/domain/status';
import { ValueObject } from '../../../valueObject';
import { zodDomainValidationError } from '../../../zodErrors';

export class CouponValue extends ValueObject<{ value: number }> {
  constructor(props: { value: number }) {
    super(props);
  }

  public static reconstitute(value: number): CouponValue {
    return new CouponValue({ value });
  }

  get value() {
    return this.props.value;
  }
}
