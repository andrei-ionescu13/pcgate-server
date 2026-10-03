import { AssetDto, AssetMapper } from '../../assetMapper';
import { MetaDto, MetaMapper } from '../../metaMapper';
import { DealDoc } from './model';

export interface DealDto {
  _id: string;
  cover: AssetDto;
  title: string;
  description: string;
  slug: string;
  startDate: Date;
  endDate: Date | null;
  meta: MetaDto;
  createdAt: Date;
  updatedAt: Date | null;
  products: string[];
}

export class DealMapper {
  static toDto(doc: DealDoc): DealDto {
    return {
      _id: doc._id,
      cover: AssetMapper.toDto(doc.cover),
      title: doc.title,
      description: doc.description,
      slug: doc.slug,
      startDate: doc.startDate,
      endDate: doc.endDate,
      meta: MetaMapper.toDto(doc.meta),
      createdAt: doc.createdAt,
      updatedAt: doc.updatedAt,
      products: doc.products,
    };
  }

  static toDtoList(docs: DealDoc[]): DealDto[] {
    return docs.map((doc) => DealMapper.toDto(doc));
  }
}
