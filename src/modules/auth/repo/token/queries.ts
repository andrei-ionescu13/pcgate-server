import { Collection } from 'mongodb';
import { TokenDoc, Type } from '../../model';
import { TokenDto, TokenMapper } from '../../tokenMapper';

export interface TokenQueriesRepoI {
  findByTokenAndUser: (token: string, user: string) => Promise<TokenDto | null>;
  findByTypeAndUser: (type: string, user: string) => Promise<TokenDto | null>;
}

export class TokenQueriesRepo implements TokenQueriesRepoI {
  constructor(private collection: Collection<TokenDoc>) {}

  async findByTokenAndUser(value: string, user: string) {
    const doc = await this.collection.findOne({ value, user });
    if (!doc) return null;

    return TokenMapper.toDto(doc);
  }

  async findByTypeAndUser(type: Type, user: string) {
    const doc = await this.collection.findOne({ type, user });
    if (!doc) return null;

    return TokenMapper.toDto(doc);
  }
}
