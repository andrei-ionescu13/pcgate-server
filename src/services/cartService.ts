import { ProductModel } from '../modules/product/model';
import { ProductRepo } from '../modules/product/ProductRepo';
import { Cart } from '../user/domain/cart';

const checkObjectIdIncludes = (arr, item) => {
  let included = false;

  for (let index = 0; index < arr.length; index++) {
    if (arr[index].equals(item)) {
      included = true;
      break;
    }
  }

  return included;
};

const checkHowManyItemsWithSameProductId = (array, item) =>
  array.reduce((acc, _item) => {
    if (_item.productId.equals(item.productId)) {
      return acc + 1;
    }

    return acc;
  }, 0);

const getPriceAftercoupon = (price, coupon) => {
  if (coupon.type === 'percentage') {
    return price - (coupon.value / 100) * price;
  }

  return price - coupon.value;
};

const applySelectedProductscoupon = (items, coupon) => {
  const tempItems = [...items];
  tempItems.forEach((item) => {
    if (
      !item.couponIsApplied &&
      checkObjectIdIncludes(
        coupon.products.map((product) => product._id),
        item.productId,
      ) &&
      checkHowManyItemsWithSameProductId(tempItems, item) < 2
    ) {
      item.quantity -= 1;
      item.maxQuantity -= 1;

      const newItem = {
        ...item,
        maxQuantity: 1,
        quantity: 1,
        finalLinePrice: getPriceAftercoupon(item.product.price, coupon),
        finalPrice: getPriceAftercoupon(item.product.price, coupon),
        originalPrice: item.product.initialPrice,
        originalLinePrice: item.product.initialPrice,
        couponIsApplied: true,
      };
      delete newItem._id;

      tempItems.push(newItem);
    }
  });

  return tempItems.filter((item) => item.quantity > 0);
};

const removeSelectedProductscoupon = (items) => {
  let tempItems = [...items];

  tempItems.forEach((item) => {
    if (item.couponIsApplied) {
      if (checkHowManyItemsWithSameProductId(items, item) < 2) {
        const newItem = {
          ...item,
          maxQuantity: 1,
          quantity: 1,
          finalLinePrice: item.product.price * item.quantity,
          finalPrice: item.product.price,
          originalPrice: item.product.initialPrice,
          originalLinePrice: item.product.initialPrice,
          couponIsApplied: false,
        };
        delete newItem._id;
        tempItems.push(newItem);
      } else {
        const item2 = tempItems.find(
          (_item) => _item.productId.equals(item.productId) && !_item.couponIsApplied,
        );
        item2.quantity += 1;
        item2.maxQuantity += 1;
      }
      tempItems = tempItems.filter((_item) => _item._id !== item._id);
    }
  });

  return tempItems;
};

export class CartService {
  updateCartProducts = async (cart: Cart) => {
    const updatedCart = cart;
    updatedCart.hasPriceChanged = false;
    updatedCart.hasQuantityChanged = false;
    updatedCart.hasUnavailable = false;

    const productRepo = new ProductRepo(ProductModel);

    for (let index = 0; index < updatedCart.items.length; index++) {
      const upToDateProduct = await productRepo.getProduct(updatedCart.items[index].productId);

      if (!upToDateProduct || upToDateProduct.keys.length === 0) {
        if (!updatedCart.hasUnavailable) {
          updatedCart.hasUnavailable = true;
          updatedCart.items[index].isUnavailable = true;
        }
      }

      if (updatedCart.items[index].product.price !== upToDateProduct.price) {
        if (!updatedCart.hasPriceChanged) {
          updatedCart.hasPriceChanged = true;
        }

        updatedCart.items[index].hasPriceChanged =
          updatedCart.items[index].product.price !== upToDateProduct.price;
      }

      if (
        updatedCart.items[index].quantity > upToDateProduct.keys.length &&
        upToDateProduct.keys.length
      ) {
        if (!updatedCart.hasQuantityChanged) {
          updatedCart.hasQuantityChanged = true;
        }

        updatedCart.items[index].hasQuantityChanged = true;
        updatedCart.items[index].quantity = upToDateProduct.keys.length;
      }

      updatedCart.items[index].product = upToDateProduct;
      updatedCart.items[index].maxQuantity = upToDateProduct.keys.length;
    }

    return updatedCart;
  };

  calculateCart = (cart): Cart => {
    const updatedCart = { ...cart };
    updatedCart.items = updatedCart.items.map((item) => ({
      ...item,
      finalPrice: item.product.price,
      finalLinePrice: item.product.price * item.quantity,
      originalPrice: item.product.originalPrice || item.product.price,
      originalLinePrice: (item.product.originalPrice || item.product.price) * item.quantity,
    }));

    updatedCart.itemCount = updatedCart.items.reduce((acc, item) => {
      acc += item.quantity;
      return acc;
    }, 0);

    updatedCart.originalTotalPrice = updatedCart.items.reduce((acc, item) => {
      acc += item.isUnavailable ? 0 : item.originalLinePrice;
      return acc;
    }, 0);

    updatedCart.totalPrice = updatedCart.items.reduce((acc, item) => {
      acc += item.isUnavailable ? 0 : item.finalLinePrice;
      return acc;
    }, 0);

    if (updatedCart.coupon?.productSelection === 'general') {
      updatedCart.totalPrice = getPriceAftercoupon(updatedCart.totalPrice, updatedCart.coupon);
    }

    updatedCart.totalDiscount = updatedCart.originalTotalPrice - updatedCart.totalPrice;
    updatedCart.discounts = updatedCart.items
      .filter((item) => item.product.discount)
      .map((item) => item.product.discount._id);

    return updatedCart;
  };

  convertCartPrices = (cart, exchangeRates, currency = 'USD') => ({
    ...cart,
    originalTotalPrice: (cart.originalTotalPrice * exchangeRates[currency]).toFixed(2),
    totalDiscount: (cart.totalDiscount * exchangeRates[currency]).toFixed(2),
    totalPrice: (cart.totalPrice * exchangeRates[currency]).toFixed(2),
    items: cart.items.map((item) => ({
      ...item,
      finalLinePrice: (item.finalLinePrice * exchangeRates[currency]).toFixed(2),
      finalPrice: (item.finalPrice * exchangeRates[currency]).toFixed(2),
      originalLinePrice: (item.originalLinePrice * exchangeRates[currency]).toFixed(2),
      originalPrice: (item.originalPrice * exchangeRates[currency]).toFixed(2),
      product: {
        ...item.product,
        initialPrice: item.product.initialPrice
          ? (item.product.initialPrice * exchangeRates[currency]).toFixed(2)
          : null,
        price: (item.product.price * exchangeRates[currency]).toFixed(2),
      },
    })),
  });
}
