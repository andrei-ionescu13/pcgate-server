import * as z from 'zod';
import { v7 as uuid7 } from 'uuid';
import { Result } from '../../../result';
import { zodDomainValidationError } from '../../../zodErrors';

type TokenPropsType = 'refresh-token' | 'activation-token' | 'password-reset-token';

interface TokenProps {
  _id: string;
  user: any;
  value: string;
  expiresAt: Date;
  createdAt: Date;
  type: TokenPropsType;
}

interface CreateTokenProps extends Omit<TokenProps, '_id' | 'createdAt'> {}

export class Token {
  constructor(private readonly props: TokenProps) {}

  static create(props: CreateTokenProps): Result<Token, Error> {
    const schema = z.object({
      user: z.string(),
      value: z.string(),
      expiresAt: z.date().refine((date) => date.getTime() > Date.now(), {
        message: 'expiresAt must be in the future',
      }),
      type: z.enum(['refresh-token', 'activation-token', 'password-reset-token']),
    });

    const validation = schema.safeParse(props);

    if (validation.error) {
      console.trace(validation.error);
      return Result.fail(zodDomainValidationError(validation.error));
    }

    return Result.ok(
      new Token({
        ...props,
        createdAt: new Date(),
        _id: uuid7(),
      }),
    );
  }

  public static reconstitute(props: TokenProps) {
    return new Token(props);
  }

  isExpired() {
    return this.props.expiresAt < new Date();
  }

  get _id() {
    return this.props._id;
  }

  get user() {
    return this.props.user;
  }

  get value() {
    return this.props.value;
  }

  get expiresAt() {
    return this.props.expiresAt;
  }

  get createdAt() {
    return this.props.createdAt;
  }

  get type() {
    return this.props.type;
  }
}
