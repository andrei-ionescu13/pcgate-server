import * as z from 'zod';
import { DomainValidationError } from '../../blog/article/domain/status';
import { ValueObject } from '../../../valueObject';
import { zodDomainValidationError } from '../../../zodErrors';

export class CouponCode extends ValueObject<{ value: string }> {
  constructor(props: { value: string }) {
    super(props);
  }

  static reconstitute(code: string): CouponCode {
    return new CouponCode({ value: code });
  }

  get value() {
    return this.props.value;
  }
}
