import { AssetDto, AssetMapper } from '../../assetMapper';

export interface PublisherDto {
  _id: string;
  name: string;
  slug: string;
  createdAt: Date;
  updatedAt: Date | null;
  logo: AssetDto;
}

export class PublisherMapper {
  static toDto(entity: any): PublisherDto {
    return {
      _id: entity._id,
      name: entity.name,
      slug: entity.slug,
      createdAt: entity.createdAt,
      updatedAt: entity.updatedAt,
      logo: AssetMapper.toDto(entity.logo),
    };
  }

  static toDtoList(entities: any[]): PublisherDto[] {
    return entities.map((entity) => this.toDto(entity));
  }
}
