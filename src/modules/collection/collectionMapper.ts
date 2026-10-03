import { Collection } from 'mongodb';
import { Asset } from '../../asset';
import { AssetDto, AssetMapper } from '../../assetMapper';
import { Meta } from '../../meta';
import { MetaDto, MetaMapper } from '../../metaMapper';
import { CollectionDoc } from './model';

export interface CollectionDto {
  cover: AssetDto;
  title: string;
  description: string | null;
  slug: string;
  startDate: Date;
  endDate: Date | null;
  meta: MetaDto;
  createdAt: Date;
  updatedAt: Date | null;
  isDeal: boolean;
  _id: string;
}

export class CollectionMapper {
  static toDto(entity: CollectionDoc): CollectionDto {
    return {
      cover: AssetMapper.toDto(entity.cover),
      title: entity.title,
      description: entity.description,
      slug: entity.slug,
      startDate: entity.startDate,
      endDate: entity.endDate,
      meta: MetaMapper.toDto(entity.meta),
      createdAt: entity.createdAt,
      updatedAt: entity.updatedAt,
      isDeal: entity.isDeal,
      _id: entity._id,
    };
  }

  static toDtoList(entities: any[]): CollectionDto[] {
    return entities.map((entity) => this.toDto(entity));
  }
}
