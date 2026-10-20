/* eslint-disable max-lines */
import express, { Request, Response } from 'express';
import multer from 'multer';
import { verifyToken } from '../../middleware/verify-token';
import { activateUserController } from '../auth/useCases/activateUser';
import { getNewAccesTokenController } from '../auth/useCases/getNewAccesToken';
import { getPasswordResetTokenController } from '../auth/useCases/getPasswordResetToken';
import { loginController } from '../auth/useCases/login';
import { loginWithGoogleController } from '../auth/useCases/loginWithGoogle';
import { logoutController } from '../auth/useCases/logout';
import { registerController } from '../auth/useCases/register';
import { resetPasswordController } from '../auth/useCases/resetPassword';
import { searchUsercouponsController } from '../coupon/useCases/searchUserCoupons';
import { searchUserReviewsController } from '../review/useCases/searchUserReviews';
import { addProductToCartController } from './useCases/addProductToCart';
import { addProductToWishlistController } from './useCases/addProductToWishlist';
import { applycouponController } from './useCases/applyPromoCode';
import { changeProductQuantityController } from './useCases/changeProductQuantity';
import { changeUserAvatarController } from './useCases/changeUserAvatar';
import { checkoutController } from './useCases/checkout';
import { getUserController } from './useCases/getUser';
import { getUserCartController } from './useCases/getUserCart';
import { listUserWishlistProductsController } from './useCases/listUserWishlistProducts';
import { removeProductFromCartController } from './useCases/removeProductFromCart';
import { removeProductFromWishlistController } from './useCases/removeProductFromWishlist';
import { removecouponController } from './useCases/removePromocode';
import { searchUserLibraryController } from './useCases/searchUserLibrary';

export const userRoutes = express.Router();

userRoutes.post('/checkout', verifyToken, (req: Request, res: Response) =>
  checkoutController.execute(req, res),
);

userRoutes.get('/me', verifyToken, (req: Request, res: Response) =>
  getUserController.execute(req, res),
);

userRoutes.get('/promo-codes', verifyToken, (req: Request, res: Response) =>
  searchUsercouponsController.execute(req, res),
);

userRoutes.get('/wishlist', verifyToken, (req: Request, res: Response) =>
  listUserWishlistProductsController.execute(req, res),
);

userRoutes.post('/wishlist', verifyToken, (req: Request, res: Response) =>
  addProductToWishlistController.execute(req, res),
);

userRoutes.delete('/wishlist', verifyToken, (req: Request, res: Response) =>
  removeProductFromWishlistController.execute(req, res),
);

userRoutes.get('/reviews', verifyToken, (req: Request, res: Response) =>
  searchUserReviewsController.execute(req, res),
);

userRoutes.get('/library', verifyToken, (req: Request, res: Response) =>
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

userRoutes.put('/avatar', verifyToken, upload.single('avatar'), (req: Request, res: Response) =>
  changeUserAvatarController.execute(req, res),
);

userRoutes.post('/cart', verifyToken, (req: Request, res: Response) =>
  addProductToCartController.execute(req, res),
);

userRoutes.delete('/cart', verifyToken, (req: Request, res: Response) =>
  removeProductFromCartController.execute(req, res),
);

userRoutes.get('/cart', verifyToken, (req: Request, res: Response) =>
  getUserCartController.execute(req, res),
);

userRoutes.post('/login', (req: Request, res: Response) => loginController.execute(req, res));

userRoutes.post('/google', (req: Request, res: Response) =>
  loginWithGoogleController.execute(req, res),
);

userRoutes.post('/cart/promo-code', verifyToken, (req: Request, res: Response) =>
  applycouponController.execute(req, res),
);

userRoutes.post('/register', (req: Request, res: Response) => registerController.execute(req, res));

userRoutes.get('/access-token', (req: Request, res: Response) =>
  getNewAccesTokenController.execute(req, res),
);

userRoutes.get('/activate', (req: Request, res: Response) =>
  activateUserController.execute(req, res),
);

userRoutes.post('/logout', (req: Request, res: Response) => logoutController.execute(req, res));

userRoutes.post('/password-reset-token', (req: Request, res: Response) =>
  getPasswordResetTokenController.execute(req, res),
);

userRoutes.put('/password-reset', (req: Request, res: Response) =>
  resetPasswordController.execute(req, res),
);

userRoutes.put('/cart/quantity', verifyToken, (req: Request, res: Response) =>
  changeProductQuantityController.execute(req, res),
);

userRoutes.delete('/cart/promo-code', verifyToken, (req: Request, res: Response) =>
  removecouponController.execute(req, res),
);
