import { ProductDto, ProductMapper } from './modules/product/productMapper';
import { PriceConverter } from './priceConverter';

export class ProductPricesConverter {
  static convert(product: ProductDto, rate: number): ProductDto {
    const price = PriceConverter.convert(product.price, rate);
    const originalPrice = product.originalPrice
      ? PriceConverter.convert(product.originalPrice, rate)
      : null;

    console.log(product);
    return {
      ...product,
      price,
      originalPrice,
    };
  }

  static convertList(products: ProductDto[], rate: number): ProductDto[] {
    return products.map((product) => ProductPricesConverter.convert(product, rate));
  }
}
