/* eslint-disable max-lines */
import express, { Request, Response } from 'express';
import multer from 'multer';
import { verifyToken } from '../middleware/verify-token';
import { activateUserController } from './useCases/activateUser';
import { addOrderController } from './useCases/addOrder';
import { addProductToCartController } from './useCases/addProductToCart';
import { addProductToWishlistController } from './useCases/addProductToWishlist';
import { applycouponController } from './useCases/applycoupon';
import { changeProductQuantityController } from './useCases/changeProductQuantity';
import { changeUserAvatarController } from './useCases/changeUserAvatar';
import { checkoutController } from './useCases/checkout';
import { getNewAccesTokenController } from './useCases/getNewAccesToken';
import { getPasswordResetTokenController } from './useCases/getPasswordResetToken';
import { getUserController } from './useCases/getUser';
import { getUserCartController } from './useCases/getUserCart';
import { listUserWishlistProductsController } from './useCases/listUserWishlistProducts';
import { loginController } from './useCases/login';
import { loginWithGoogleController } from './useCases/loginWithGoogle';
import { logoutController } from './useCases/logout';
import { registerController } from './useCases/register';
import { removeProductFromCartController } from './useCases/removeProductFromCart';
import { removeProductFromWishlistController } from './useCases/removeProductFromWishlist';
import { removecouponController } from './useCases/removecoupon';
import { resetPasswordController } from './useCases/resetPassword';
import { searchUserLibraryController } from './useCases/searchUserLibrary';
import { searchUsercouponsController } from './useCases/searchUsercoupons';
import { searchUserReviewsController } from './useCases/searchUserReviews';

const router = express.Router();

router.post('/checkout', verifyToken, (req: Request, res: Response) =>
  checkoutController.execute(req, res),
);

router.get('/me', verifyToken, (req: Request, res: Response) =>
  getUserController.execute(req, res),
);

router.get('/promo-codes', verifyToken, (req: Request, res: Response) =>
  searchUsercouponsController.execute(req, res),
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
  applycouponController.execute(req, res),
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
  removecouponController.execute(req, res),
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

// const getPriceAftercoupon = (price, coupon) => {
//   if (coupon.type === 'percentage') {
//     return price - (coupon.value / 100) * price;
//   }

//   return price - coupon.value;
// };

// const applySelectedProductscoupon = (items, coupon) => {
//   const tempItems = [...items];
//   tempItems.forEach((item) => {
//     if (
//       !item.couponIsApplied &&
//       checkObjectIdIncludes(
//         coupon.products.map((product) => product._id),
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
//         finalLinePrice: getPriceAftercoupon(item.product.price, coupon),
//         finalPrice: getPriceAftercoupon(item.product.price, coupon),
//         originalPrice: item.product.initialPrice,
//         originalLinePrice: item.product.initialPrice,
//         couponIsApplied: true,
//       };
//       delete newItem._id;

//       tempItems.push(newItem);
//     }
//   });

//   return tempItems.filter((item) => item.quantity > 0);
// };

// const removeSelectedProductscoupon = (items) => {
//   let tempItems = [...items];

//   tempItems.forEach((item) => {
//     if (item.couponIsApplied) {
//       if (checkHowManyItemsWithSameProductId(items, item) < 2) {
//         const newItem = {
//           ...item,
//           maxQuantity: 1,
//           quantity: 1,
//           finalLinePrice: item.product.price * item.quantity,
//           finalPrice: item.product.price,
//           originalPrice: item.product.initialPrice,
//           originalLinePrice: item.product.initialPrice,
//           couponIsApplied: false,
//         };
//         delete newItem._id;
//         tempItems.push(newItem);
//       } else {
//         const item2 = tempItems.find(
//           (_item) => _item.productId.equals(item.productId) && !_item.couponIsApplied,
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
//   if (!updatedCart.coupon) {
//     updatedCart.items = removeSelectedProductscoupon(updatedCart.items);
//   }

//   if (updatedCart.coupon?.productSelection === 'selected') {
//     if (apply) {
//       updatedCart.items = applySelectedProductscoupon(
//         updatedCart.items,
//         updatedCart.coupon,
//       );
//     }

//     let hasProductWithcouponApplied = false;

//     for (let index = 0; index < updatedCart.items.length; index++) {
//       if (updatedCart.items[index].couponIsApplied) {
//         hasProductWithcouponApplied = true;
//         break;
//       }
//     }

//     if (!hasProductWithcouponApplied) {
//       updatedCart.coupon = null;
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

//   if (updatedCart.coupon?.productSelection === 'general') {
//     updatedCart.totalPrice = getPriceAftercoupon(
//       updatedCart.totalPrice,
//       updatedCart.coupon,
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
