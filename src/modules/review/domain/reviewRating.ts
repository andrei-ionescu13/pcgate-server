import * as z from 'zod';
import { Result } from '../../../result';
import { ValueObject } from '../../../valueObject';
import { zodDomainValidationError } from '../../../zodErrors';
import { DomainValidationError } from '../../blog/article/domain/status';

export class ReviewRating extends ValueObject<{ value: number }> {
  constructor(props: { value: number }) {
    super(props);
  }

  static create(rating: number): Result<ReviewRating, DomainValidationError> {
    const schema = z.number().min(1).max(5).int();
    const validation = schema.safeParse(rating);

    if (validation.error) return Result.fail(zodDomainValidationError(validation.error));

    return Result.ok(new ReviewRating({ value: rating }));
  }

  static reconstitute(rating: number): ReviewRating {
    return new ReviewRating({ value: rating });
  }

  get value() {
    return this.props.value;
  }
}
