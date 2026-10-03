import { Token } from './domain/token';
import { TokenDoc } from './model';

type Type = 'refresh-token' | 'activation-token' | 'password-reset-token';

export interface TokenDto {
  _id: string;
  user: any;
  value: string;
  expiresAt: Date;
  createdAt: Date;
  type: Type;
}

export class TokenMapper {
  static toDomain(doc: TokenDoc): Token {
    const token = Token.reconstitute(doc);
    return token;
  }

  static toPersistence(token: Token): TokenDoc {
    return {
      _id: token._id,
      user: token.user,
      value: token.value,
      expiresAt: token.expiresAt,
      createdAt: token.createdAt,
      type: token.type,
    };
  }

  static toDto(doc: TokenDoc): TokenDto {
    return {
      _id: doc._id,
      user: doc.user,
      value: doc.value,
      expiresAt: doc.expiresAt,
      type: doc.type,
      createdAt: doc.createdAt,
    };
  }
}
