import { LanguageDoc } from './model';

export interface LanguageDto {
  name: string;
  code: string;
  _id: string;
}

export class LanguageMapper {
  static toDto(entity: any): LanguageDto {
    return {
      _id: entity._id,
      name: entity.name,
      code: entity.code,
    };
  }

  static toDtoList(entities: any[]): LanguageDto[] {
    return entities.map((entity) => this.toDto(entity));
  }
}
