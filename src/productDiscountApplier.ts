import { Discount } from './modules/discount/domain/discount';
import { ProductDto } from './modules/product/productMapper';

export class ProductDisplayPriceCalculator {
  public static apply(product: ProductDto, discount?: Discount): ProductDto {
    console.log(product, discount);
    if (!discount) {
      return product;
    }

    if (!discount.isActive) {
      return product;
    }

    if (discount.product !== product._id) {
      return product;
    }

    let updatedPrice: number;

    if (discount.type.value === 'amount') {
      if (product.price - discount.value.value < 0) {
        return product;
      }

      updatedPrice = product.price - discount.value.value;
    } else {
      updatedPrice = product.price * ((100 - discount.value.value) / 100);
    }

    return {
      ...product,
      originalPrice: product.price,
      price: updatedPrice,
    };
  }

  public static applyMultiple(products: ProductDto[], discounts: Discount[]): ProductDto[] {
    return products.map((product) => {
      const discount = discounts.find((discount) => product.discount === discount._id);
      return this.apply(product, discount);
    });
  }
}
