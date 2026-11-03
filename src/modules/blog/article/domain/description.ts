import * as z from 'zod';
import { DomainValidationError } from './status';
import { Result } from '../../../../result';
import { ValueObject } from '../../../../valueObject';
import { zodDomainValidationError } from '../../../../zodErrors';

interface DescriptionProps {
  value: string;
}

export class Description extends ValueObject<DescriptionProps> {
  private constructor(props: DescriptionProps) {
    super(props);
  }

  static create(description: string): Result<Description, DomainValidationError> {
    const schema = z.string().min(24).max(120);
    const result = schema.safeParse(description);

    if (result.error) {
      console.trace(result.error);
      return Result.fail(zodDomainValidationError(result.error));
    }

    return Result.ok(new Description({ value: description }));
  }

  public static reconstitute(description: string) {
    return new Description({ value: description });
  }

  get value() {
    return this.props.value;
  }
}
