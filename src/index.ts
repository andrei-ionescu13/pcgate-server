import cookieParser from 'cookie-parser';
import cors from 'cors';
import express, { Request, Response } from 'express';
import { webhooksController } from './webhooks';
import { Mongo } from './mongo';
import { CLIENT_URL, PORT } from './constants';
import { publisherRoutes } from './modules/publisher/routes';
import { authRoutes } from './modules/auth/routes';
import { collectionRoutes } from './modules/collection/routes';
import { couponRoutes } from './modules/coupon/routes';
import { orderRoutes } from './modules/orders/routes';
import { platformRoutes } from './modules/platform/routes';
import { keyRoutes } from './modules/key/routes';
import { languageRoutes } from './modules/language/routes';
import { productRoutes } from './modules/product/routes';
import { reviewRoutes } from './modules/review/routes';
import { operatingSystemRoutes } from './modules/operatingSystem/routes';
import { articleRoutes } from './modules/blog/article/routes';
import { articleCategoryRoutes } from './modules/blog/article-category/routes';
import { articleTagRoutes } from './modules/blog/article-tag/routes';
import { genreRoutes } from './modules/genre/routes';
import { featureRoutes } from './modules/feature/routes';
import { currencyRoutes } from './modules/currency/routes';
import { developerRoutes } from './modules/developer/routes';
import { dealRoutes } from './modules/deals/routes';
import { userRoutes } from './modules/user/routes';

const port = PORT || 5000;
const app = express();

const run = async () => {
  try {
    await Mongo.connect();
  } catch (error) {
    console.trace(error);
  }

  app.use(cookieParser());
  app.use(
    cors({
      origin: CLIENT_URL,
      credentials: true,
    }),
  );

  app.post('/webhooks', express.raw({ type: 'application/json' }), (req: Request, res: Response) =>
    webhooksController.execute(req, res),
  );

  app.use(express.json());

  app.use(reviewRoutes);
  app.use(userRoutes);
  app.use('/auth', authRoutes);
  app.use('/keys', keyRoutes);
  app.use('/operating-systems', operatingSystemRoutes);
  app.use('/articles', articleRoutes);
  app.use('/article-categories', articleCategoryRoutes);
  app.use('/article-tags', articleTagRoutes);
  app.use('/developers', developerRoutes);
  app.use('/features', featureRoutes);
  app.use('/currencies', currencyRoutes);
  app.use('/languages', languageRoutes);
  app.use('/genres', genreRoutes);
  app.use('/publishers', publisherRoutes);
  app.use('/products', productRoutes);
  app.use('/collections', collectionRoutes);
  app.use('/platforms', platformRoutes);
  app.use('/orders', orderRoutes);
  app.use('/orders', orderRoutes);
  app.use('/coupons', couponRoutes);
  app.use('/deals', dealRoutes);

  app.use((error, req, res, next) => {
    if (error) {
      console.trace(error.message);
      const { status, message } = error;
      res.status(status || 500).json({ message });
    }
  });
  // const exchangeRatesCommandsRepo = new ExchangeRatesCommandsRepo(
  //   Mongo.getCollection('exchange_rates'),
  // );
  // await exchangeRatesCommandsRepo.saveMultiple();
  app.listen(port);
};

run();
