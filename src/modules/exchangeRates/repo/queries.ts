import { Collection } from 'mongodb';
import { ExchangeRatesDoc } from '../model';
import { ExchangeRateDto, ExchangeRateMapper } from '../exchangeRateMapper';

export interface ExchangeRatesQueriesRepoI {
  getExchangeRate: (currency: string) => Promise<ExchangeRateDto | null>;
  listAll: () => Promise<ExchangeRateDto[]>;
}

export class ExchangeRatesQueriesRepo implements ExchangeRatesQueriesRepoI {
  constructor(private collection: Collection<ExchangeRatesDoc>) {}

  async getExchangeRate(currency: string) {
    const doc = await this.collection.findOne({ currency });
    if (!doc) return null;

    return ExchangeRateMapper.toDto(doc);
  }

  async listAll() {
    const docs = await this.collection.find({}).toArray();
    return ExchangeRateMapper.toDtoList(docs);
  }
}
