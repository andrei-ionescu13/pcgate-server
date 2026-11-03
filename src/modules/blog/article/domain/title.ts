import * as z from 'zod';
import { Result } from '../../../../result';
import { ValueObject } from '../../../../valueObject';
import { zodDomainValidationError } from '../../../../zodErrors';
import { DomainValidationError } from './status';

interface TitleProps {
  value: string;
}

export class Title extends ValueObject<TitleProps> {
  private constructor(props: TitleProps) {
    super(props);
  }

  public static create(title: string): Result<Title, DomainValidationError> {
    const schema = z.string().min(12).max(120);
    const result = schema.safeParse(title);

    if (result.error) {
      console.trace(result.error);
      return Result.fail(zodDomainValidationError(result.error));
    }

    return Result.ok(new Title({ value: title }));
  }

  public static reconstitute(title: string) {
    return new Title({ value: title });
  }

  public get value() {
    return this.props.value;
  }
}
