import { ExchangeRatesDoc } from './model';

export interface ExchangeRateDto {
  currency: string;
  value: number;
  _id: string;
}

export class ExchangeRateMapper {
  static toDto(doc: ExchangeRatesDoc): ExchangeRateDto {
    return {
      currency: doc.currency,
      value: doc.value,
      _id: doc._id,
    };
  }

  static toDtoList(docs: ExchangeRatesDoc[]): ExchangeRateDto[] {
    return docs.map((doc) => this.toDto(doc));
  }
}
