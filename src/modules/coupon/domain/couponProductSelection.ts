import * as z from 'zod';
import { DomainValidationError } from '../../blog/article/domain/status';
import { ValueObject } from '../../../valueObject';
import { zodDomainValidationError } from '../../../zodErrors';

type CouponProductSelectionValue = 'general' | 'selected';

export class CouponProductSelection extends ValueObject<{ value: CouponProductSelectionValue }> {
  constructor(props: { value: CouponProductSelectionValue }) {
    super(props);
  }

  public static reconstitute(
    productSelection: CouponProductSelectionValue,
  ): CouponProductSelection {
    return new CouponProductSelection({ value: productSelection });
  }

  get value() {
    return this.props.value;
  }
}
