import z from 'zod';
import { DomainValidationError } from '../../blog/article/domain/status';
import { ValueObject } from '../../../valueObject';
import { Result } from '../../../result';
import { zodDomainValidationError } from '../../../zodErrors';

interface ProductRatingProps {
  average: number;
  distribution: {
    1: number;
    2: number;
    3: number;
    4: number;
    5: number;
  };
}

export class ProductRating extends ValueObject<ProductRatingProps> {
  private constructor(props: ProductRatingProps) {
    super(props);
  }

  static create(props: ProductRatingProps): Result<ProductRating, DomainValidationError> {
    const schema = z.object({
      average: z.number().min(0).max(5),
      distribution: z.object({
        1: z.number().int().nonnegative(),
        2: z.number().int().nonnegative(),
        3: z.number().int().nonnegative(),
        4: z.number().int().nonnegative(),
        5: z.number().int().nonnegative(),
      }),
    });
    const result = schema.safeParse(props);

    if (result.error) {
      console.trace(result.error);
      return Result.fail(zodDomainValidationError(result.error));
    }

    return Result.ok(new ProductRating(props));
  }

  static reconstitute(props: ProductRatingProps): ProductRating {
    return new ProductRating(props);
  }

  get average() {
    return this.props.average;
  }

  get distribution() {
    return this.props.distribution;
  }
}
