import * as z from 'zod';
import { Result } from '../../../../result';
import { ValueObject } from '../../../../valueObject';
import { zodDomainValidationError } from '../../../../zodErrors';
import { DomainValidationError } from './status';

interface MarkdownProps {
  value: string;
}

export class Markdown extends ValueObject<MarkdownProps> {
  private constructor(props: MarkdownProps) {
    super(props);
  }

  static create(markdown: string): Result<Markdown, DomainValidationError> {
    const schema = z.string().min(120).max(1024);
    const result = schema.safeParse(markdown);

    if (result.error) {
      console.trace(result.error);
      return Result.fail(zodDomainValidationError(result.error));
    }

    return Result.ok(new Markdown({ value: markdown }));
  }

  public static reconstitute(markdown: string) {
    return new Markdown({ value: markdown });
  }

  get value() {
    return this.props.value;
  }
}
