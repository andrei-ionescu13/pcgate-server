import { Result } from '../../../result';
import { ValueObject } from '../../../valueObject';
import * as z from 'zod';
import { zodDomainValidationError } from '../../../zodErrors';

interface ProductLanguageProps {
  name: string;
  code: string;
}

export class ProductLanguage extends ValueObject<ProductLanguageProps> {
  constructor(props: ProductLanguageProps) {
    super(props);
  }

  public static create(props: ProductLanguageProps) {
    const schema = z.object({
      name: z.string(),
      code: z.string().min(2).max(2),
    });

    const result = schema.safeParse(props);

    if (result.error) {
      return Result.fail(zodDomainValidationError(result.error));
    }

    return Result.ok(new ProductLanguage(props));
  }

  static reconstitute(props: ProductLanguageProps): ProductLanguage {
    return new ProductLanguage(props);
  }
}
