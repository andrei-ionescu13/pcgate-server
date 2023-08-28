import { Model } from 'mongoose';
import { Repo } from '../repo';
import { Currency } from './model';

export interface CurrencyRepoI extends Repo {
  exists: (id: string) => Promise<boolean>;
  listCurrencies: () => Promise<Currency[]>;
}

export class CurrencyRepo implements CurrencyRepoI {
  constructor(private currencyModel: Model<Currency>) {}

  exists = async (id: string) => !!(await this.currencyModel.findById(id));

  getByCode = (code: string) => this.currencyModel.findOne({ code });

  listCurrencies = () => this.currencyModel.find({});
}
