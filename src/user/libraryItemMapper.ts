import { KeyDto, KeyMapper } from '../modules/key/keyMapper';
import { LineItemDto, LineItemMapper } from '../modules/orders/lineItemMapper';
import { ProductDto, ProductMapper } from '../modules/product/productMapper';
import { Cart } from './domain/cart';
import { CartDoc, LibraryItemDoc } from './model';

export interface LibraryItemDto {
  product: ProductDto;
  createdAt: string;
  key: KeyDto;
}

export class LibraryItemMapper {
  public static toDto(doc: LibraryItemDoc): LibraryItemDto {
    return {
      product: ProductMapper.toDto(doc.product),
      createdAt: doc.createdAt,
      key: KeyMapper.toDto(doc.key),
    };
  }

  public static toDtoList(docs: LibraryItemDoc[]): LibraryItemDto[] {
    return docs.map((doc) => LibraryItemMapper.toDto(doc));
  }
}
