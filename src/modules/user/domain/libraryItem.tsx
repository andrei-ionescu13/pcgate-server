import { Entity } from '../../../entity';
import * as z from 'zod';
import { DomainValidationError } from '../../blog/article/domain/status';
import { zodDomainValidationError } from '../../../zodErrors';
import { v7 as uuid7 } from 'uuid';
import { Result } from '../../../result';

interface LibraryItemProps {
  product: string;
  createdAt: Date;
  key: string;
  _id: string;
}

interface CreateLibraryItemProps extends Omit<LibraryItemProps, '_id' | 'createdAt'> {}

export class LibraryItem extends Entity<LibraryItemProps> {
  constructor(props: LibraryItemProps) {
    super(props);
  }

  public static create(props: CreateLibraryItemProps): Result<LibraryItem, DomainValidationError> {
    const schema = z.object({
      product: z.uuidv7(),
      createdAt: z.date(),
      key: z.uuid(),
    });

    const result = schema.safeParse(props);

    if (result.error) {
      return Result.fail(zodDomainValidationError(result.error));
    }

    return Result.ok(
      new LibraryItem({
        ...props,
        _id: uuid7(),
        createdAt: new Date(),
      }),
    );
  }

  public static reconstitute(props: LibraryItemProps) {
    return new LibraryItem(props);
  }

  get _id() {
    return this.props._id;
  }

  get key() {
    return this.props.key;
  }

  get product() {
    return this.props.product;
  }

  get createdAt() {
    return this.props.createdAt;
  }
}
