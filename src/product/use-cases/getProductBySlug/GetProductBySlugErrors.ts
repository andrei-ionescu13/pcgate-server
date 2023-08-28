import { Result } from '../../../Result';
import { UseCaseError } from '../../../UseCaseError';

export namespace GetProductBySlugUseErrors {
  export class NotFoundError extends Result<UseCaseError> {
    constructor() {
      super(false, { message: `No product found` } as UseCaseError, null);
    }
  }
}
