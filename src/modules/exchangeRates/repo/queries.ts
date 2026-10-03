import { Collection } from 'mongodb';
import { ExchangeRatesDoc } from '..';

export interface ExchangeRatesQueriesRepoI {
  listAll: () => Promise<ExchangeRatesDoc>;
}

export class ExchangeRatesQueriesRepo implements ExchangeRatesQueriesRepoI {
  constructor(private collection: Collection<ExchangeRatesDoc>) {}

  listAll = async () => {
    const doc = (await this.collection.find({}).toArray())[0];
    return doc;
  };
}
