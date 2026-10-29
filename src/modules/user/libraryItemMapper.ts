import { KeyDto, KeyMapper } from '../key/keyMapper';
import { ProductDto, ProductMapper } from '../product/productMapper';
import { LibraryItemDoc, LibraryPupulatedFullDoc } from './model';
import { LibraryItem } from './domain/libraryItem';

export interface LibraryItemDto {
  product: ProductDto;
  createdAt: Date;
  key: KeyDto;
}

export class LibraryItemMapper {
  public static toDomain(doc: LibraryItemDoc): LibraryItem {
    const libraryItem = LibraryItem.reconstitute({
      product: doc.product,
      createdAt: doc.createdAt,
      key: doc.key,
      _id: doc._id,
    });

    return libraryItem;
  }

  public static toDomainList(docs: LibraryItemDoc[]): LibraryItem[] {
    return docs.map((doc) => LibraryItemMapper.toDomain(doc));
  }

  public static toDto(doc: LibraryPupulatedFullDoc): LibraryItemDto {
    return {
      product: ProductMapper.toDto(doc.product),
      createdAt: doc.createdAt,
      key: KeyMapper.toDto(doc.key),
    };
  }

  public static toDtoList(docs: LibraryPupulatedFullDoc[]): LibraryItemDto[] {
    return docs.map((doc) => LibraryItemMapper.toDto(doc));
  }

  public static toPersistence(entity: LibraryItem): LibraryItemDoc {
    return {
      product: entity.product,
      createdAt: entity.createdAt,
      key: entity.key,
      _id: entity._id,
    };
  }

  public static toPersistenceList(docs: LibraryItem[]): LibraryItemDoc[] {
    return docs.map((doc) => LibraryItemMapper.toPersistence(doc));
  }
}
