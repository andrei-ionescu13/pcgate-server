import { AssetDto, AssetMapper } from '../../assetMapper';
import { PlatformDoc } from './model';

export interface PlatformDto {
  _id: string;
  name: string;
  createdAt: Date;
  updatedAt: Date | null;
  logo: AssetDto;
  url: string;
}

export class PlatformMapper {
  static toDto(entity: PlatformDoc): PlatformDto {
    return {
      _id: entity._id,
      name: entity.name,
      createdAt: entity.createdAt,
      updatedAt: entity.updatedAt,
      url: entity.url,
      logo: AssetMapper.toDto(entity.logo),
    };
  }

  static toDtoList(entities: PlatformDoc[]): PlatformDto[] {
    return entities.map((entity) => this.toDto(entity));
  }
}
