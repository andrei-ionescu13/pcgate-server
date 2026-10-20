import { Product } from './modules/product/domain/product';
import { ProductDto, ProductMapper } from './modules/product/productMapper';
import { PriceConverter } from './priceConverter';

export class ProductPricesConverter {
  static convert(product: Product, rate: number): ProductDto {
    const dto = ProductMapper.domainToDto(product);
    dto.price = PriceConverter.convert(dto.price, rate);
    dto.originalPrice = dto.originalPrice ? PriceConverter.convert(dto.originalPrice, rate) : null;

    return dto;
  }

  static convertList(products: Product[], rate: number): ProductDto[] {
    return products.map((product) => this.convert(product, rate));
  }
}
