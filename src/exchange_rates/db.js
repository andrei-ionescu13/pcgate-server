import { ObjectId } from 'mongodb';

export class ExchangeRatesDb {
  ExchangeRatesModel;

  constructor(ArticleModel) {
    this.ExchangeRatesModel = ArticleModel;
  }

  listAll = () => (this.ExchangeRatesModel.find({})).lean();

  createExchangeRates = (props) => this.ExchangeRatesModel.create(props);
}