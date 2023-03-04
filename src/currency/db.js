export class CurrencyDb {
  CurrencyModel;

  constructor(CurrencyModel) {
    this.CurrencyModel = CurrencyModel;
  }

  listCurrencies = () => this.CurrencyModel.find({});

  getByCode = (code) => this.CurrencyModel.findOne({ code })
}