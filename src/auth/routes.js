/* eslint-disable max-lines */
import express from 'express';
const router = express.Router();
import { userDb, tokenDb } from './index.js';
import bcrypt from 'bcrypt';
import crypto from 'crypto';
import jwt from 'jsonwebtoken';
import { ACCESS_TOKEN_SECRET, API_URL, CLIENT_URL, REFRESH_TOKEN_SECRET } from '../constants.js';
import { sendEmail } from '../services/email.js';
import { verifyToken } from '../middleware/verify-token.js';
import { ForbiddenError, NotFoundError } from '../errors.js';
import { productDb } from '../product/index.js';
import { exchangeRatesDb } from '../exchange_rates/index.js';
import { orderServices } from '../orders/services.js';
import { keyDb } from '../key/index.js';
import { uploader } from '../uploader.js';
import multer from 'multer';
import { promoCodeDb } from '../promo-code/index.js';
import { Console } from 'console';
import { currencyDb } from '../currency/index.js';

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

const checkHowManyItemsWithSameProductId = (array, item) => array.reduce((acc, _item) => {
  if (_item.productId.equals(item.productId)) {
    return acc + 1;
  }

  return acc;
}, 0);

const getPriceAfterPromoCode = (price, promoCode) => {
  if (promoCode.type === 'percentage') {
    return price - ((promoCode.value / 100) * price);
  }

  return price - promoCode.value;
};

const applySelectedProductsPromoCode = (items, promoCodeUsed) => {
  const tempItems = [...items];
  tempItems.forEach((item) => {
    if (
      !item.promoCodeIsApplied
      && checkObjectIdIncludes(promoCodeUsed.products.map((product) => product._id), item.productId)
      && checkHowManyItemsWithSameProductId(tempItems, item) < 2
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
        promoCodeIsApplied: true
      }
      delete newItem._id;

      tempItems.push(newItem)
    }
  })

  return tempItems.filter((item) => item.quantity > 0);
}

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
          promoCodeIsApplied: false
        }
        delete newItem._id;
        tempItems.push(newItem);
      } else {
        const item2 = tempItems.find((_item) => _item.productId.equals(item.productId) && !_item.promoCodeIsApplied);
        item2.quantity += 1;
        item2.maxQuantity += 1;
      }
      tempItems = tempItems.filter((_item) => _item._id !== item._id)
    }
  })

  return tempItems;
}

const calculateCart = (cart, apply = true) => {
  const updatedCart = { ...cart };
  if (!updatedCart.promoCodeUsed) {
    updatedCart.items = removeSelectedProductsPromoCode(updatedCart.items);
  }

  if (updatedCart.promoCodeUsed?.productSelection === 'selected') {

    if (apply) {
      updatedCart.items = applySelectedProductsPromoCode(updatedCart.items, updatedCart.promoCodeUsed)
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
    updatedCart.totalPrice = getPriceAfterPromoCode(updatedCart.totalPrice, updatedCart.promoCodeUsed)
  }

  updatedCart.totalDiscount = updatedCart.originalTotalPrice - updatedCart.totalPrice;
  updatedCart.discounts = updatedCart.items.filter((item) => item.product.discount).map((item) => item.product.discount._id);

  return updatedCart;
};

const updateCartProducts = async (cart) => {
  const updatedCart = { ...cart };
  updatedCart.hasPriceChanged = false;
  updatedCart.hasQuantityChanged = false;
  updatedCart.hasUnavailable = false;

  for (let index = 0; index < updatedCart.items.length; index++) {
    const upToDateProduct = await productDb.getProduct(updatedCart.items[index].productId);

    if (!updatedCart.hasPriceChanged) {
      updatedCart.hasPriceChanged = updatedCart.items[index].product.price !== upToDateProduct.price;
    }

    if (!updatedCart.hasQuantityChanged) {
      updatedCart.hasQuantityChanged = updatedCart.items[index].quantity > upToDateProduct.keyCount;
    }

    if (!updatedCart.hasUnavailable) {
      updatedCart.hasUnavailable = upToDateProduct.keyCount === 0;
    }

    updatedCart.items[index].product = upToDateProduct;
    updatedCart.items[index].hasPriceChanged = updatedCart.items[index].product.price !== upToDateProduct.price;
    updatedCart.items[index].isUnavailable = upToDateProduct.keyCount === 0;
    updatedCart.items[index].maxQuantity = upToDateProduct.keyCount;
    // updatedCart.items[index].quantity = updatedCart.items[index].quantity > upToDateProduct.keyCount ? upToDateProduct.keyCount : updatedCart.items[index].quantity;
    updatedCart.items[index].hasQuantityChanged = updatedCart.items[index].quantity > upToDateProduct.keyCount;
  }

  return updatedCart;
};

const convertCartPrices = async (cart, currency) => {
  const exchangeRates = (await exchangeRatesDb.listAll())[0];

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
        initialPrice: item.product.initialPrice ? (item.product.initialPrice * exchangeRates[currency]).toFixed(2) : null,
        price: (item.product.price * exchangeRates[currency]).toFixed(2)
      }
    }))
  }
};


router.delete('/cart', verifyToken, async (req, res, next) => {
  const userId = req.user;
  const { itemId } = req.body;
  const currency = req.cookies.preferredCurrency || 'USD';

  try {
    const user = await userDb.getUser(userId);
    if (!user) throw new NotFoundError('User not found');

    let cart = user.cart;

    cart.items = cart.items.filter((item) => {
      return !item._id.equals(itemId)
    });
    cart = await updateCartProducts(cart);
    cart = calculateCart(cart, false);

    await userDb.updateUser(userId, { cart });
    cart = await convertCartPrices(cart, currency);
    res.json(cart);
  } catch (error) {
    next(error);
  }
});

router.post('/cart/promo-code', verifyToken, async (req, res, next) => {
  const userId = req.user;
  const code = req.body.code;

  try {
    let user = await userDb.getUserFull(userId);
    if (!user) throw new NotFoundError('User not found');
    let cart = user.cart;

    const promoCode = await promoCodeDb.getPromoCodeByCode(code);
    if (!promoCode) throw new NotFoundError('Promo code not found');

    if (cart.promoCodeUsed) throw new ForbiddenError('A promo code is already applied');

    if (promoCode.endDate && (new Date(promoCode.endDate)).getTime() <= Date.now()) {
      throw new ForbiddenError('Promo code expired');
    }
    user.promoCodesUsed.forEach((promoCodeUsed) => {
      if (promoCodeUsed.equals(promoCode._id)) {
        throw new ForbiddenError('Promo code used');
      }
    });

    if (promoCode.userSelection === 'selected') {
      let included = false;

      for (let index = 0; index < user.promoCodes.length; index++) {
        if (user.promoCodes[index]._id.equals(promoCode._id)) {
          included = true;
          break;
        }
      }

      if (!included) throw new NotFoundError('Promo code not found');
    }


    if (promoCode.productSelection === 'selected') {
      let included = false;

      for (let index = 0; index < cart.items.length; index++) {
        if (checkObjectIdIncludes(promoCode.products, cart.items[index].productId)) {
          included = true;
          break;
        }
      }

      if (!included) throw new NotFoundError('Promo code not appliable');
    }

    cart.promoCodeUsed = promoCode;
    cart = await updateCartProducts(cart);
    cart = calculateCart(cart);
    user = await userDb.updateUser(userId, { cart });
    user = await userDb.getUser(userId);

    res.json(calculateCart(user.cart));

  } catch (error) {
    next(error);
  }
});

router.post('/register', async (req, res, next) => {
  const { email, password } = req.body;

  try {
    const exists = await userDb.findByEmail(email);

    if (exists) {
      res.status(403).send({
        message: 'User with this email already exists'
      });
      return;
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    const activationToken = crypto.randomBytes(32).toString('hex');
    const expiresAt = new Date();

    expiresAt.setDate(expiresAt.getDate() + 7);

    const user = await userDb.create({
      email,
      password: hashedPassword,
      avatar: `https://avatars.dicebear.com/api/bottts/${crypto.randomBytes(8).toString('hex')}.svg`
    });

    await tokenDb.create({
      user: user._id,
      token: activationToken,
      expiresAt,
      type: 'activation-token'
    });

    const link = `${API_URL}/auth/activate?token=${activationToken}&userId=${user._id}`;
    await sendEmail(user.email, 'Activate', link);
    res.json({ status: 'OK' });
  } catch (error) {
    next(error);
  }
});

router.post('/login', async (req, res) => {
  const { email, password } = req.body;

  try {
    const user = await userDb.findByEmail(email);

    if (!user) {
      res.status(422).json({
        message: 'Wrong email or password'
      });
      return;
    }

    const valid = await bcrypt.compare(password, user.password);

    if (!valid) {
      res.status(422).json({
        message: 'Wrong email or password'
      });
      return;
    }

    const refreshToken = jwt.sign(
      {
        userId: user.id,
        email: user.email,
        avatar: user.avatar?.url || user.avatar
      },
      REFRESH_TOKEN_SECRET,
      { expiresIn: '7d' }
    );
    const accessToken = jwt.sign(
      {
        userId: user.id,
        email: user.email,
        avatar: user.avatar?.url || user.avatar
      },
      ACCESS_TOKEN_SECRET,
      { expiresIn: '1h' });


    const expiresAt = new Date();

    expiresAt.setDate(expiresAt.getDate() + 7);

    await tokenDb.create({
      user: user.id,
      token: refreshToken,
      expiresAt,
      type: 'refresh-token'
    });

    res.cookie('accessToken', accessToken, { maxAge: 60 * 60 * 1000, httpOnly: true });
    res.cookie('refreshToken', refreshToken, { maxAge: 7 * 24 * 60 * 60 * 1000, httpOnly: true });
    res.json({ accessToken, refreshToken });
  } catch (error) {
    return res.status(500);
  }
});

router.get('/access-token', async (req, res, next) => {
  const { refreshToken } = req.cookies;

  if (!refreshToken) {
    return res.status(403).send({ message: 'Refresh token required' });
  }

  try {
    const { userId } = jwt.verify(refreshToken, REFRESH_TOKEN_SECRET);
    const refreshTokenDoc = await tokenDb.findByTokenAndUser(refreshToken, userId);

    if (!refreshTokenDoc || refreshTokenDoc.expiresAt < Date.now()) {
      return res.status(401).send({ message: 'Invalid refresh token' });
    }

    const user = await userDb.getUser(userId);
    const accessToken = jwt.sign(
      {
        userId: user._id,
        email: user.email,
        avatar: user?.avatar
      },
      ACCESS_TOKEN_SECRET,
      { expiresIn: '1h' });

    res.cookie('accessToken', accessToken, { maxAge: 60 * 60 * 1000, httpOnly: true });
    res.json(accessToken);
  } catch (err) {
    return res.status(401).send({ message: 'Invalid refresh token' });
  }
});

router.get('/activate', async (req, res, next) => {
  const { userId, token } = req.query;

  if (!userId || !token) {
    res.status(500).send();
    return;
  }

  try {
    const activationToken = await tokenDb.findByTokenAndUser(token, userId);

    if (!activationToken) {
      res.status(500).send({ message: 'Invalid or expired activation token' });
      return;
    }

    await userDb.updateUser(userId, { status: 'active' });
    await tokenDb.deleteToken(activationToken._id);
    res.redirect(`${CLIENT_URL}/login`);
  } catch (error) {
    next(error);
  }
});

router.post('/logout', (_, res, next) => {
  res.clearCookie('accessToken');
  res.clearCookie('refreshToken');
  res.json({ ok: 'ok' });
});

router.post('/password-reset-token', async (req, res, next) => {
  try {
    const { email } = req.body;
    const user = await userDb.findByEmail(email);

    if (!user) {
      res.status(404).json({ message: 'User not found' });
      return;
    };

    const token = await tokenDb.findByTypeAndUser('password-reset-token', user._id);

    if (token) await token.deleteOne();
    const resetToken = crypto.randomBytes(32).toString('hex');
    const expiresAt = new Date();

    expiresAt.setDate(expiresAt.getDate() + 7);

    tokenDb.create({
      user: user._id,
      token: resetToken,
      expiresAt,
      type: 'password-reset-token'
    });

    const link = `${CLIENT_URL}/password-reset?token=${resetToken}&userId=${user._id}`;
    await sendEmail(user.email, 'Reset', link);

    res.json({});
  } catch (error) {
    next(error);
  }
});

router.put('/password-reset', async (req, res, next) => {
  const { userId, token, password } = req.body;

  try {
    const passwordResetToken = await tokenDb.findByTokenAndUser(token, userId);
    if (!passwordResetToken || passwordResetToken.type !== 'password-reset-token') {
      res.status(404).send({ message: 'Invalid or expired password reset token' });
      return;
    }
    const hash = await bcrypt.hash(password, 10);

    await userDb.updateUser(userId, { password: hash });
    await tokenDb.deleteToken(passwordResetToken._id);
    res.status(200).json({});
  } catch (error) {
    next(error);
  }
});

router.get('/me', verifyToken, async (req, res, next) => {
  const userId = req.user;
  try {
    const user = await userDb.getUser(userId);

    if (!user) {
      res.status(404).send({ message: 'User not found' });
      return;
    }

    res.json(user);
  } catch (error) {
    next(error);
  }
});

router.get('/orders', verifyToken, async (req, res, next) => {
  const userId = req.user;
  const query = req.query;

  try {
    const user = await userDb.getUser(userId);
    if (!user) {
      res.status(404).send({ message: 'User not found' });
      return;
    }

    const result = await userDb.getUserOrders(user._id, query);
    res.json(result);
  } catch (error) {
    next(error);
  }
});

router.get('/promo-codes', verifyToken, async (req, res, next) => {
  const userId = req.user;
  const query = req.query;

  try {
    const user = await userDb.getUser(userId);
    if (!user) {
      res.status(404).send({ message: 'User not found' });
      return;
    }

    const result = await userDb.getUserPromoCodes(user._id, query);
    res.json(result);
  } catch (error) {
    next(error);
  }
});

router.get('/orders/:id', verifyToken, async (req, res, next) => {
  const userId = req.user;
  const { id: orderId } = req.params;

  try {
    const user = await userDb.getUser(userId);
    if (!user) {
      res.status(404).send({ message: 'User not found' });
      return;
    }
    const order = await userDb.getUserOrder(user._id, orderId);

    for (let index = 0; index < order.lineItems.length; index++) {
      for (let index2 = 0; index2 < order.lineItems[index].keys.length; index2++) {
        const key = await keyDb.getKey(order.lineItems[index].keys[index2]);
        order.lineItems[index].keys[index2] = {
          _id: key._id,
          product: key.product,
          value: key.status === 'secret' ? null : key.value
        }
      }
    }

    res.json(order);
  } catch (error) {
    next(error);
  }
});

router.post('/key/reveal/:id', verifyToken, async (req, res, next) => {
  const userId = req.user;
  const { id: productKey } = req.params;

  try {
    const user = await userDb.getUser(userId);

    if (!user) {
      res.status(404).send({ message: 'User not found' });
      return;
    }

    const order = await userDb.getUserOrderByKey(user._id, productKey);

    if (!order) {
      res.status(404).send({ message: 'Order not found' });
      return;
    }

    const key = await keyDb.getKey(productKey);

    if (!key) {
      res.status(404).send({ message: 'Key not found' });
      return;
    }

    await keyDb.updateKey(productKey, { status: 'revealed' });

    res.json(key.value);
  } catch (error) {
    next(error);
  }
});

router.post('/wishlist', verifyToken, async (req, res, next) => {
  const { productId } = req.body;
  const userId = req.user;

  try {
    const user = await userDb.getUser(userId);
    if (!user) throw new NotFoundError('User not found');

    const product = await productDb.getProduct(productId);
    if (!product) throw new NotFoundError('Product not found');

    let isInWishlist = false;

    for (let index = 0; index < user.wishlist.length; index++) {
      if (user.wishlist[index].equals(productId)) {
        isInWishlist = true;
        break;
      }
    }

    if (isInWishlist) throw new ForbiddenError('Product is in wishlist already');

    await userDb.addProductToWishlist(userId, productId);

    res.json(product._id);
  } catch (error) {
    next(error);
  }
});

router.delete('/wishlist', verifyToken, async (req, res, next) => {
  const { productId } = req.body;
  const userId = req.user;

  try {
    const user = await userDb.getUser(userId);
    if (!user) throw new NotFoundError('User not found');

    const product = await productDb.getProduct(productId);
    if (!product) throw new NotFoundError('Product not found');

    let isInWishlist = false;

    for (let index = 0; index < user.wishlist.length; index++) {
      if (user.wishlist[index].equals(productId)) {
        isInWishlist = true;
        break;
      }
    }

    if (!isInWishlist) throw new ForbiddenError('Product is not in wishlist');

    await userDb.removeProductFromWishlist(userId, productId);

    res.json(product._id);
  } catch (error) {
    next(error);
  }
});

router.get('/wishlist', verifyToken, async (req, res, next) => {
  const userId = req.user;

  try {
    const user = await userDb.getUser(userId);
    if (!user) throw new NotFoundError('User not found');

    const wishlist = await userDb.getWishlist(userId);

    res.json(wishlist);
  } catch (error) {
    next(error);
  }
});

router.post('/cart', verifyToken, async (req, res, next) => {
  const userId = req.user;
  const { productId } = req.body;
  const currency = req.cookies.preferredCurrency || 'USD';

  try {
    const user = await userDb.getUser(userId);
    if (!user) throw new NotFoundError('User not found');

    const product = await productDb.getProduct(productId);

    if (!product) throw new NotFoundError('Product not found');

    let cart = user.cart;
    const productInCart = cart.items.find((item) => item.productId.equals(product._id) && !item.promoCodeIsApplied);

    if (productInCart) {
      productInCart.quantity += 1;
      // if (productInCart.quantity > product.keyCount) {
      //   throw new ForbiddenError('Product not available');
      // }
    } else {
      // if (!product.keyCount) {
      //   throw new ForbiddenError('Product not available');
      // }

      cart.items.push({
        product,
        productId: product._id,
        quantity: 1,
      });
    }


    cart = calculateCart(cart);

    const t = (array, item) => array.reduce((acc, _item) => {
      if (_item.productId.equals(item.productId)) {
        return acc + item.quantity;
      }
      return acc;
    }, 0);

    cart.items.forEach((item) => {
      if (t(cart.items, item) > product.keyCount) {
        throw new ForbiddenError('Product not available');
      }
    })

    await userDb.updateUser(userId, { cart });
    cart = await convertCartPrices(cart, currency);
    res.json(cart);
  } catch (error) {
    next(error);
  }
});



router.put('/cart/quantity', verifyToken, async (req, res, next) => {
  const userId = req.user;
  const currency = req.cookies.preferredCurrency || 'USD';
  const { productId, quantity } = req.body;
  const parsedQuantity = Number.parseInt(quantity)

  try {
    if (parsedQuantity <= 0) throw new ForbiddenError('');

    const user = await userDb.getUser(userId);
    if (!user) throw new NotFoundError('User not found');

    const product = await productDb.getProduct(productId);
    if (!product) throw new NotFoundError('Product not found');

    let cart = user.cart;

    const productInCart = cart.items.find((item) => item.productId.equals(product._id));

    if (!productInCart) throw new ForbiddenError('');
    if (productInCart.promoCodeIsApplied) throw new ForbiddenError('');
    if (parsedQuantity > product.keyCount) throw new ForbiddenError('');

    productInCart.quantity = parsedQuantity;

    cart = await updateCartProducts(cart);
    cart = calculateCart(cart);
    await userDb.updateUser(userId, { cart });
    cart = await convertCartPrices(cart, currency);
    res.json(cart);
  } catch (error) {
    next(error);
  }
});

router.get('/cart', verifyToken, async (req, res, next) => {
  const userId = req.user;
  const currency = req.cookies.preferredCurrency || 'USD';

  try {
    const user = await userDb.getUser(userId);
    if (!user) throw new NotFoundError('User not found');

    let cart = user.cart;
    cart = await updateCartProducts(cart);
    cart = calculateCart(cart);
    await userDb.updateUser(userId, { cart });
    cart = await convertCartPrices(cart, currency);
    res.json(cart);
  } catch (error) {
    next(error);
  }
});



router.delete('/cart/promo-code', verifyToken, async (req, res, next) => {
  const userId = req.user;

  try {
    const user = await userDb.getUser(userId);
    if (!user) throw new NotFoundError('User not found');
    let cart = user.cart;

    cart.promoCodeUsed = null;
    cart = await updateCartProducts(cart);
    cart = calculateCart(cart);
    await userDb.updateUser(userId, { cart });
    res.json(cart);
  } catch (error) {
    next(error);
  }
});

router.post('/order', verifyToken, async (req, res, next) => {
  const userId = req.user;
  const currency = req.cookies.preferredCurrency || 'USD';

  const user = await userDb.getUser(userId);
  if (!user) {
    res.status(404).send({ message: 'User not found' });
    return;
  }

  let cart = user.cart;
  cart = await updateCartProducts(cart);

  if (cart.hasPriceChanged || cart.hasQuantityChanged || cart.hasUnavailable) {
    throw new ForbiddenError('');
  }

  cart = await convertCartPrices(cart, currency);
  const currencyDoc = await currencyDb.getByCode(currency);

  const orderProps = {
    ...cart,
    lineItems: cart.items,
    orderNumber: '123456789',
    email: user.email,
    customer: user._id,
    currency: currencyDoc
  }

  for (let index = 0; index < orderProps.lineItems.length; index++) {
    const keys = await keyDb.getRandomKeysForProduct(orderProps.lineItems[index].productId, orderProps.lineItems[index].quantity);
    orderProps.lineItems[index].keys = keys.map((key) => key._id);
    await Promise.all(keys.map((key) => keyDb.updateKey(key._id, { availability: 'unavailable' })));
  }

  delete orderProps._id;
  delete orderProps.items;

  const order = await orderServices.createOrder(orderProps);
  const promises = [];

  order.lineItems.forEach((item) => item.keys.forEach((key) => {
    const libraryItem = {
      product: item.product,
      key
    }

    promises.push(userDb.addUserLibraryItem(user._id, libraryItem));
  }))

  await Promise.all(promises);
  cart = {
    ...cart,
    discounts: [],
    itemCount: 0,
    items: [],
    originalTotalPrice: 0,
    totalDiscount: 0,
    totalPrice: 0,
  }
  await userDb.updateUser(user._id, { cart })
  await userDb.addOrder(user._id, order._id);
  res.status(201).json(cart);
})


router.get('/reviews', verifyToken, async (req, res, next) => {
  const userId = req.user;
  const query = req.query;

  try {
    const user = await userDb.getUser(userId);
    if (!user) throw new NotFoundError('User not found');

    const reviews = await userDb.listUserReviews(user._id, query);

    res.json(reviews);
  } catch (error) {
    next(error);
  }
});

router.get('/library', verifyToken, async (req, res, next) => {
  const userId = req.user;
  const query = req.query;

  try {
    const user = await userDb.getUser(userId);
    if (!user) throw new NotFoundError('User not found');

    const result = await userDb.getLibrary(user._id, query);
    result.items = result.items.map((item) => {
      return {
        ...item,
        key: {
          _id: item.key._id,
          value: item.key.status === 'secret' ? null : item.key.value
        }
      }
    })
    res.json(result);
  } catch (error) {
    next(error);
  }
});

const storage = multer.memoryStorage();
const upload = multer({
  storage: storage,
  fileFilter: (_, file, cb) => {
    const whitelist = [
      'image/png',
      'image/jpeg',
      'image/jpg',
      'image/webp'
    ]

    if (!whitelist.includes(file.mimetype)) {
      return cb(new Error('file is not allowed'))
    }

    cb(null, true)
  }
})

router.put('/avatar', verifyToken, upload.single('avatar'), async (req, res, next) => {
  const userId = req.user;
  const file = req.file;

  try {
    const user = await userDb.getUserFull(userId);
    if (!user) throw new NotFoundError('User not found');

    const uploadedAvatar = await uploader.uploadFile(file, 'avatars');

    if (user.avatar?.public_id) {
      await uploader.delete(user.avatar?.public_id);
    }

    await userDb.updateUser(user._id, { avatar: uploadedAvatar });

    res.json(uploadedAvatar.url);
  } catch (error) {
    next(error);
  }
});


export default router;