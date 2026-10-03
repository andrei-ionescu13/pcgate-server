import * as z from 'zod';
import { DomainValidationError } from '../../blog/article/domain/status';
import { ValueObject } from '../../../valueObject';
import { zodDomainValidationError } from '../../../zodErrors';

type CouponUserSelectionValue = 'general' | 'selected';

export class CouponUserSelection extends ValueObject<{ value: CouponUserSelectionValue }> {
  constructor(props: { value: CouponUserSelectionValue }) {
    super(props);
  }

  public static reconstitute(userSelection: CouponUserSelectionValue): CouponUserSelection {
    return new CouponUserSelection({ value: userSelection });
  }

  get value() {
    return this.props.value;
  }
}
