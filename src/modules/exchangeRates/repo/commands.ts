import { Collection } from 'mongodb';
import { ExchangeRatesDoc } from '../model';
import { ExchangeRateDto, ExchangeRateMapper } from '../exchangeRateMapper';

export interface ExchangeRatesQueriesRepoI {
  listAll: () => Promise<ExchangeRateDto[]>;
}

export class ExchangeRatesQueriesRepo implements ExchangeRatesQueriesRepoI {
  constructor(private collection: Collection<ExchangeRatesDoc>) {}

  async listAll() {
    const docs = await this.collection.find({}).toArray();
    return ExchangeRateMapper.toDtoList(docs);
  }
}
