import z from 'zod';
import { v7 as uuid7 } from 'uuid';
import { KeyAvailability } from './keyAvailability';
import { KeyStatus } from './keyStatus';
import { KeyValue } from './keyValue';
import { Result } from '../../../result';
import { zodDomainValidationError } from '../../../zodErrors';
import { DomainValidationError } from '../../blog/article/domain/status';

interface KeyProps {
  product: string;
  createdAt: Date;
  value: KeyValue;
  availability: KeyAvailability;
  status: KeyStatus;
  _id: string;
  updatedAt: Date | null;
}

interface KeyCreateProps extends Omit<KeyProps, 'createdAt' | 'updatedAt' | '_id'> {}

export class Key {
  constructor(private props: KeyProps) {}

  public static create(props: KeyCreateProps): Result<Key, DomainValidationError> {
    const schema = z.object({
      product: z.uuidv7(),
    });

    const result = schema.safeParse(props);

    if (result.error) {
      console.trace(result.error);
      return Result.fail(zodDomainValidationError(result.error));
    }

    return Result.ok(
      new Key({
        ...props,
        createdAt: new Date(),
        updatedAt: null,
        _id: uuid7(),
      }),
    );
  }

  public static reconstitute(props: KeyProps) {
    return new Key(props);
  }

  public updateStatus(status: KeyStatus) {
    this.props.status = status;
  }

  public setToUnavalable() {
    this.props.availability = new KeyAvailability({ value: 'unavailable' });
  }

  public setToAvalable() {
    this.props.availability = new KeyAvailability({ value: 'available' });
  }

  public updateAvailabilityToUnavailable(): Result<undefined, DomainValidationError> {
    if (this.props.availability.value === 'unavailable') {
      return Result.fail(
        new DomainValidationError('key availability already set to "unavailable"'),
      );
    }

    const availability = KeyAvailability.reconstitute('unavailable');
    this.props.availability = availability;

    return Result.ok();
  }

  get product() {
    return this.props.product;
  }

  get createdAt() {
    return this.props.createdAt;
  }

  get value() {
    return this.props.value;
  }

  get availability() {
    return this.props.availability;
  }

  get status() {
    return this.props.status;
  }

  get _id() {
    return this.props._id;
  }

  get updatedAt() {
    return this.props.updatedAt;
  }
}
