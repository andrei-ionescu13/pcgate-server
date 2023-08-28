import { Repo } from '../repo';

export interface ExchangeRatesRepoI {
  listAll: () => any;
  createExchangeRates: any;
}

export class ExchangeRatesRepo implements ExchangeRatesRepoI {
  constructor(private exchangeRatesModel) {}

  listAll = async () => (await this.exchangeRatesModel.find({}).lean())[0];

  createExchangeRates = (props) => this.exchangeRatesModel.create(props);
}
