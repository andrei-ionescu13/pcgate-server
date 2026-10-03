export interface CurrencyDto {
  name: string;
  code: string;
  symbol: string;
  _id: string;
}

interface Currencypersistence {
  name: string;
  code: string;
  symbol: string;
  _id: string;
}

export class CurrencyMapper {
  static toDto(entity: any): CurrencyDto {
    return {
      name: entity.name,
      code: entity.code,
      symbol: entity.symbol,
      _id: entity._id,
    };
  }

  static toDtoList(entities: any[]): CurrencyDto[] {
    return entities.map((entity) => this.toDto(entity));
  }
}
