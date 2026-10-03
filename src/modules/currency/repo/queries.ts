import { Collection } from 'mongodb';
import { CurrencyDoc } from '../model';
import { CurrencyDto, CurrencyMapper } from '../currencyMapper';

export interface CurrencyQeuriesRepoI {
  getByCode: (code: string) => Promise<CurrencyDto | null>;
  listCurrencies: () => Promise<CurrencyDto[]>;
}

export class CurrencyQeuriesRepo implements CurrencyQeuriesRepoI {
  constructor(private collection: Collection<CurrencyDoc>) {}

  async getByCode(code: string) {
    const doc = await this.collection.findOne({ code });
    if (!doc) return null;

    return CurrencyMapper.toDto(doc);
  }

  async listCurrencies() {
    const docs = await this.collection.find({}).toArray();
    return CurrencyMapper.toDtoList(docs);
  }
}
