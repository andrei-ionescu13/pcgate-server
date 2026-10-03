import { Collection } from 'mongodb';
import { TokenDoc } from '../../model';
import { Token } from '../../domain/token';
import { TokenMapper } from '../../tokenMapper';

export interface TokenCommandsRepoI {
  save: (token: Token) => Promise<void>;
  deleteToken: (id: string) => Promise<void>;
}

export class TokenCommandsRepo implements TokenCommandsRepoI {
  constructor(private collection: Collection<TokenDoc>) {}

  async save(token: Token) {
    const persistence = TokenMapper.toPersistence(token);
    await this.collection.updateOne({ _id: token._id }, { $set: persistence }, { upsert: true });
  }

  async deleteToken(id: string) {
    await this.collection.deleteOne({ _id: id });
  }
}
