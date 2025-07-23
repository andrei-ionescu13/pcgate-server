/* eslint-disable max-lines */
import express, { Request, Response } from 'express';
import multer from 'multer';
import { verifyToken } from '../middleware/verify-token';
import { activateUserController } from './use-cases/activateUser';
import { addOrderController } from './use-cases/addOrder';
import { addProductToCartController } from './use-cases/addProductToCart';
import { addProductToWishlistController } from './use-cases/addProductToWishlist';
import { applyPromoCodeController } from './use-cases/applyPromoCode';
import { changeProductQuantityController } from './use-cases/changeProductQuantity';
import { changeUserAvatarController } from './use-cases/changeUserAvatar';
import { checkoutController } from './use-cases/checkout';
import { getNewAccesTokenController } from './use-cases/getNewAccesToken';
import { getPasswordResetTokenController } from './use-cases/getPasswordResetToken';
import { getUserController } from './use-cases/getUser';
import { getUserCartController } from './use-cases/getUserCart';
import { listUserWishlistProductsController } from './use-cases/listUserWishlistProducts';
import { loginController } from './use-cases/login';
import { loginWithGoogleController } from './use-cases/loginWithGoogle';
import { logoutController } from './use-cases/logout';
import { registerController } from './use-cases/register';
import { removeProductFromCartController } from './use-cases/removeProductFromCart';
import { removeProductFromWishlistController } from './use-cases/removeProductFromWishlist';
import { removePromocodeController } from './use-cases/removePromocode';
import { resetPasswordController } from './use-cases/resetPassword';
import { searchUserLibraryController } from './use-cases/searchUserLibrary';
import { searchUserPromoCodesController } from './use-cases/searchUserPromoCodes';
import { searchUserReviewsController } from './use-cases/searchUserReviews';
import { webhooksController } from './use-cases/webhooks';
const router = express.Router();

router.post('/checkout', verifyToken, (req: Request, res: Response) =>
  checkoutController.execute(req, res),
);
router.post('/webhooks', (req: Request, res: Response) => webhooksController.execute(req, res));

router.get('/me', verifyToken, (req: Request, res: Response) =>
  getUserController.execute(req, res),
);

router.get('/promo-codes', verifyToken, (req: Request, res: Response) =>
  searchUserPromoCodesController.execute(req, res),
);

router.get('/wishlist', verifyToken, (req: Request, res: Response) =>
  listUserWishlistProductsController.execute(req, res),
);

router.post('/wishlist', verifyToken, (req: Request, res: Response) =>
  addProductToWishlistController.execute(req, res),
);

router.delete('/wishlist', verifyToken, (req: Request, res: Response) =>
  removeProductFromWishlistController.execute(req, res),
);

router.get('/reviews', verifyToken, (req: Request, res: Response) =>
  searchUserReviewsController.execute(req, res),
);

router.get('/library', verifyToken, (req: Request, res: Response) =>
  searchUserLibraryController.execute(req, res),
);

const storage = multer.memoryStorage();
const upload = multer({
  storage: storage,
  fileFilter: (_, file, cb) => {
    const whitelist = ['image/png', 'image/jpeg', 'image/jpg', 'image/webp', 'image/gif'];
    if (!whitelist.includes(file.mimetype)) {
      return cb(new Error('file is not allowed'));
    }

    cb(null, true);
  },
});

router.put('/avatar', verifyToken, upload.single('avatar'), (req: Request, res: Response) =>
  changeUserAvatarController.execute(req, res),
);

router.post('/cart', verifyToken, (req: Request, res: Response) =>
  addProductToCartController.execute(req, res),
);

router.delete('/cart', verifyToken, (req: Request, res: Response) =>
  removeProductFromCartController.execute(req, res),
);

router.get('/cart', verifyToken, (req: Request, res: Response) =>
  getUserCartController.execute(req, res),
);

router.post('/login', (req: Request, res: Response) => loginController.execute(req, res));

router.post('/google', (req: Request, res: Response) =>
  loginWithGoogleController.execute(req, res),
);

router.post('/cart/promo-code', verifyToken, (req: Request, res: Response) =>
  applyPromoCodeController.execute(req, res),
);

router.post('/register', (req: Request, res: Response) => registerController.execute(req, res));

router.get('/access-token', (req: Request, res: Response) =>
  getNewAccesTokenController.execute(req, res),
);

router.get('/activate', (req: Request, res: Response) => activateUserController.execute(req, res));

router.post('/logout', (req: Request, res: Response) => logoutController.execute(req, res));

router.post('/password-reset-token', (req: Request, res: Response) =>
  getPasswordResetTokenController.execute(req, res),
);

router.put('/password-reset', (req: Request, res: Response) =>
  resetPasswordController.execute(req, res),
);

router.put('/cart/quantity', verifyToken, (req: Request, res: Response) =>
  changeProductQuantityController.execute(req, res),
);

router.delete('/cart/promo-code', verifyToken, (req: Request, res: Response) =>
  removePromocodeController.execute(req, res),
);

router.post('/order', verifyToken, (req: Request, res: Response) =>
  addOrderController.execute(req, res),
);

export default router;

// const checkObjectIdIncludes = (arr, item) => {
//   let included = false;

//   for (let index = 0; index < arr.length; index++) {
//     if (arr[index].equals(item)) {
//       included = true;
//       break;
//     }
//   }

//   return included;
// };

// const checkHowManyItemsWithSameProductId = (array, item) =>
//   array.reduce((acc, _item) => {
//     if (_item.productId.equals(item.productId)) {
//       return acc + 1;
//     }

//     return acc;
//   }, 0);

// const getPriceAfterPromoCode = (price, promoCode) => {
//   if (promoCode.type === 'percentage') {
//     return price - (promoCode.value / 100) * price;
//   }

//   return price - promoCode.value;
// };

// const applySelectedProductsPromoCode = (items, promoCodeUsed) => {
//   const tempItems = [...items];
//   tempItems.forEach((item) => {
//     if (
//       !item.promoCodeIsApplied &&
//       checkObjectIdIncludes(
//         promoCodeUsed.products.map((product) => product._id),
//         item.productId,
//       ) &&
//       checkHowManyItemsWithSameProductId(tempItems, item) < 2
//     ) {
//       item.quantity -= 1;
//       item.maxQuantity -= 1;

//       const newItem = {
//         ...item,
//         maxQuantity: 1,
//         quantity: 1,
//         finalLinePrice: getPriceAfterPromoCode(item.product.price, promoCodeUsed),
//         finalPrice: getPriceAfterPromoCode(item.product.price, promoCodeUsed),
//         originalPrice: item.product.initialPrice,
//         originalLinePrice: item.product.initialPrice,
//         promoCodeIsApplied: true,
//       };
//       delete newItem._id;

//       tempItems.push(newItem);
//     }
//   });

//   return tempItems.filter((item) => item.quantity > 0);
// };

// const removeSelectedProductsPromoCode = (items) => {
//   let tempItems = [...items];

//   tempItems.forEach((item) => {
//     if (item.promoCodeIsApplied) {
//       if (checkHowManyItemsWithSameProductId(items, item) < 2) {
//         const newItem = {
//           ...item,
//           maxQuantity: 1,
//           quantity: 1,
//           finalLinePrice: item.product.price * item.quantity,
//           finalPrice: item.product.price,
//           originalPrice: item.product.initialPrice,
//           originalLinePrice: item.product.initialPrice,
//           promoCodeIsApplied: false,
//         };
//         delete newItem._id;
//         tempItems.push(newItem);
//       } else {
//         const item2 = tempItems.find(
//           (_item) => _item.productId.equals(item.productId) && !_item.promoCodeIsApplied,
//         );
//         item2.quantity += 1;
//         item2.maxQuantity += 1;
//       }
//       tempItems = tempItems.filter((_item) => _item._id !== item._id);
//     }
//   });

//   return tempItems;
// };

// const calculateCart = (cart, apply = true) => {
//   const updatedCart = { ...cart };
//   if (!updatedCart.promoCodeUsed) {
//     updatedCart.items = removeSelectedProductsPromoCode(updatedCart.items);
//   }

//   if (updatedCart.promoCodeUsed?.productSelection === 'selected') {
//     if (apply) {
//       updatedCart.items = applySelectedProductsPromoCode(
//         updatedCart.items,
//         updatedCart.promoCodeUsed,
//       );
//     }

//     let hasProductWithPromoCodeApplied = false;

//     for (let index = 0; index < updatedCart.items.length; index++) {
//       if (updatedCart.items[index].promoCodeIsApplied) {
//         hasProductWithPromoCodeApplied = true;
//         break;
//       }
//     }

//     if (!hasProductWithPromoCodeApplied) {
//       updatedCart.promoCodeUsed = null;
//     }
//   }

//   updatedCart.items = updatedCart.items.map((item) => ({
//     ...item,
//     finalLinePrice: (item.finalPrice || item.product.price) * item.quantity,
//     finalPrice: item.finalPrice || item.product.price,
//     originalPrice: item.product.initialPrice,
//     originalLinePrice: item.product.initialPrice * item.quantity,
//   }));

//   updatedCart.itemCount = updatedCart.items.reduce((acc, item) => {
//     acc += item.quantity;
//     return acc;
//   }, 0);

//   updatedCart.originalTotalPrice = updatedCart.items.reduce((acc, item) => {
//     acc += item.isUnavailable ? 0 : item.originalLinePrice;
//     return acc;
//   }, 0);

//   updatedCart.totalPrice = updatedCart.items.reduce((acc, item) => {
//     acc += item.isUnavailable ? 0 : item.finalLinePrice;
//     return acc;
//   }, 0);

//   if (updatedCart.promoCodeUsed?.productSelection === 'general') {
//     updatedCart.totalPrice = getPriceAfterPromoCode(
//       updatedCart.totalPrice,
//       updatedCart.promoCodeUsed,
//     );
//   }

//   updatedCart.totalDiscount = updatedCart.originalTotalPrice - updatedCart.totalPrice;
//   updatedCart.discounts = updatedCart.items
//     .filter((item) => item.product.discount)
//     .map((item) => item.product.discount._id);

//   return updatedCart;
// };

// const updateCartProducts = async (cart) => {
//   const updatedCart = { ...cart };
//   updatedCart.hasPriceChanged = false;
//   updatedCart.hasQuantityChanged = false;
//   updatedCart.hasUnavailable = false;

//   for (let index = 0; index < updatedCart.items.length; index++) {
//     const upToDateProduct = await productDb.getProduct(updatedCart.items[index].productId);

//     if (!updatedCart.hasPriceChanged) {
//       updatedCart.hasPriceChanged =
//         updatedCart.items[index].product.price !== upToDateProduct.price;
//     }

//     if (!updatedCart.hasQuantityChanged) {
//       updatedCart.hasQuantityChanged = updatedCart.items[index].quantity > upToDateProduct.keyCount;
//     }

//     if (!updatedCart.hasUnavailable) {
//       updatedCart.hasUnavailable = upToDateProduct.keyCount === 0;
//     }

//     updatedCart.items[index].product = upToDateProduct;
//     updatedCart.items[index].hasPriceChanged =
//       updatedCart.items[index].product.price !== upToDateProduct.price;
//     updatedCart.items[index].isUnavailable = upToDateProduct.keyCount === 0;
//     updatedCart.items[index].maxQuantity = upToDateProduct.keyCount;
//     // updatedCart.items[index].quantity = updatedCart.items[index].quantity > upToDateProduct.keyCount ? upToDateProduct.keyCount : updatedCart.items[index].quantity;
//     updatedCart.items[index].hasQuantityChanged =
//       updatedCart.items[index].quantity > upToDateProduct.keyCount;
//   }

//   // const convertCartPrices = async (cart, currency) => {
//   //   const exchangeRates = (await exchangeRatesDb.listAll())[0];

//   //   return {
//   //     ...cart,
//   //     originalTotalPrice: (cart.originalTotalPrice * exchangeRates[currency]).toFixed(2),
//   //     totalDiscount: (cart.totalDiscount * exchangeRates[currency]).toFixed(2),
//   //     totalPrice: (cart.totalPrice * exchangeRates[currency]).toFixed(2),
//   //     items: cart.items.map((item) => ({
//   //       ...item,
//   //       finalLinePrice: (item.finalLinePrice * exchangeRates[currency]).toFixed(2),
//   //       finalPrice: (item.finalPrice * exchangeRates[currency]).toFixed(2),
//   //       originalLinePrice: (item.originalLinePrice * exchangeRates[currency]).toFixed(2),
//   //       originalPrice: (item.originalPrice * exchangeRates[currency]).toFixed(2),
//   //       product: {
//   //         ...item.product,
//   //         initialPrice: item.product.initialPrice
//   //           ? (item.product.initialPrice * exchangeRates[currency]).toFixed(2)
//   //           : null,
//   //         price: (item.product.price * exchangeRates[currency]).toFixed(2),
//   //       },
//   //     })),
//   //   };
//   // };

//   return updatedCart;
// };
