import { ProductModel } from '../product/model';
import { ProductRepo } from '../product/ProductRepo';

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

const getPriceAfterPromoCode = (price, promoCode) => {
  if (promoCode.type === 'percentage') {
    return price - (promoCode.value / 100) * price;
  }

  return price - promoCode.value;
};

const applySelectedProductsPromoCode = (items, promoCodeUsed) => {
  const tempItems = [...items];
  tempItems.forEach((item) => {
    if (
      !item.promoCodeIsApplied &&
      checkObjectIdIncludes(
        promoCodeUsed.products.map((product) => product._id),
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
        finalLinePrice: getPriceAfterPromoCode(item.product.price, promoCodeUsed),
        finalPrice: getPriceAfterPromoCode(item.product.price, promoCodeUsed),
        originalPrice: item.product.initialPrice,
        originalLinePrice: item.product.initialPrice,
        promoCodeIsApplied: true,
      };
      delete newItem._id;

      tempItems.push(newItem);
    }
  });

  return tempItems.filter((item) => item.quantity > 0);
};

const removeSelectedProductsPromoCode = (items) => {
  let tempItems = [...items];

  tempItems.forEach((item) => {
    if (item.promoCodeIsApplied) {
      if (checkHowManyItemsWithSameProductId(items, item) < 2) {
        const newItem = {
          ...item,
          maxQuantity: 1,
          quantity: 1,
          finalLinePrice: item.product.price * item.quantity,
          finalPrice: item.product.price,
          originalPrice: item.product.initialPrice,
          originalLinePrice: item.product.initialPrice,
          promoCodeIsApplied: false,
        };
        delete newItem._id;
        tempItems.push(newItem);
      } else {
        const item2 = tempItems.find(
          (_item) => _item.productId.equals(item.productId) && !_item.promoCodeIsApplied,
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
  updateCartProducts = async (cart) => {
    const updatedCart = { ...cart };
    updatedCart.hasPriceChanged = false;
    updatedCart.hasQuantityChanged = false;
    updatedCart.hasUnavailable = false;
    const productRepo = new ProductRepo(ProductModel);

    for (let index = 0; index < updatedCart.items.length; index++) {
      const upToDateProduct = await productRepo.getProduct(updatedCart.items[index].productId);

      if (!upToDateProduct) return;

      if (!updatedCart.hasPriceChanged) {
        updatedCart.hasPriceChanged =
          updatedCart.items[index].product.price !== upToDateProduct.price;
      }

      if (!updatedCart.hasQuantityChanged) {
        updatedCart.hasQuantityChanged =
          updatedCart.items[index].quantity > upToDateProduct.keys.length;
      }

      if (!updatedCart.hasUnavailable) {
        updatedCart.hasUnavailable = upToDateProduct.keys.length === 0;
      }

      updatedCart.items[index].product = upToDateProduct;
      updatedCart.items[index].hasPriceChanged =
        updatedCart.items[index].product.price !== upToDateProduct.price;
      updatedCart.items[index].isUnavailable = upToDateProduct.keys.length === 0;
      updatedCart.items[index].maxQuantity = upToDateProduct.keys.length;
      // updatedCart.items[index].quantity = updatedCart.items[index].quantity > upToDateProduct.keyCount ? upToDateProduct.keyCount : updatedCart.items[index].quantity;
      updatedCart.items[index].hasQuantityChanged =
        updatedCart.items[index].quantity > upToDateProduct.keys.length;
    }

    // const convertCartPrices = async (cart, currency) => {
    //   const exchangeRates = (await exchangeRatesDb.listAll())[0];

    //   return {
    //     ...cart,
    //     originalTotalPrice: (cart.originalTotalPrice * exchangeRates[currency]).toFixed(2),
    //     totalDiscount: (cart.totalDiscount * exchangeRates[currency]).toFixed(2),
    //     totalPrice: (cart.totalPrice * exchangeRates[currency]).toFixed(2),
    //     items: cart.items.map((item) => ({
    //       ...item,
    //       finalLinePrice: (item.finalLinePrice * exchangeRates[currency]).toFixed(2),
    //       finalPrice: (item.finalPrice * exchangeRates[currency]).toFixed(2),
    //       originalLinePrice: (item.originalLinePrice * exchangeRates[currency]).toFixed(2),
    //       originalPrice: (item.originalPrice * exchangeRates[currency]).toFixed(2),
    //       product: {
    //         ...item.product,
    //         initialPrice: item.product.initialPrice
    //           ? (item.product.initialPrice * exchangeRates[currency]).toFixed(2)
    //           : null,
    //         price: (item.product.price * exchangeRates[currency]).toFixed(2),
    //       },
    //     })),
    //   };
    // };

    return updatedCart;
  };

  calculateCart = (cart, apply = true) => {
    const updatedCart = { ...cart };
    if (!updatedCart.promoCodeUsed) {
      updatedCart.items = removeSelectedProductsPromoCode(updatedCart.items);
    }

    if (updatedCart.promoCodeUsed?.productSelection === 'selected') {
      if (apply) {
        updatedCart.items = applySelectedProductsPromoCode(
          updatedCart.items,
          updatedCart.promoCodeUsed,
        );
      }

      let hasProductWithPromoCodeApplied = false;

      for (let index = 0; index < updatedCart.items.length; index++) {
        if (updatedCart.items[index].promoCodeIsApplied) {
          hasProductWithPromoCodeApplied = true;
          break;
        }
      }

      if (!hasProductWithPromoCodeApplied) {
        updatedCart.promoCodeUsed = null;
      }
    }

    updatedCart.items = updatedCart.items.map((item) => ({
      ...item,
      finalLinePrice: (item.finalPrice || item.product.price) * item.quantity,
      finalPrice: item.finalPrice || item.product.price,
      originalPrice: item.product.initialPrice,
      originalLinePrice: item.product.initialPrice * item.quantity,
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

    if (updatedCart.promoCodeUsed?.productSelection === 'general') {
      updatedCart.totalPrice = getPriceAfterPromoCode(
        updatedCart.totalPrice,
        updatedCart.promoCodeUsed,
      );
    }

    updatedCart.totalDiscount = updatedCart.originalTotalPrice - updatedCart.totalPrice;
    updatedCart.discounts = updatedCart.items
      .filter((item) => item.product.discount)
      .map((item) => item.product.discount._id);

    return updatedCart;
  };

  convertCartPrices = async (cart, exchangeRates, currency = 'USD') => {
    return {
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
    };
  };
}
