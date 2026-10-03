import cookieParser from 'cookie-parser';
import cors from 'cors';
import express, { Request, Response } from 'express';
import { articleCategoryRoutes } from './article-category/index';
import { articleTagRoutes } from './article-tag/index';
import { articlesRoutes } from './article/index';
import { authRoutes } from './user/index';
import { collectionsRoutes } from './modules/collection/index';
import { currencyRoutes } from './modules/currency/index';
import { developerRoutes } from './developer/index';
import { discountRoutes } from './modules/discount/index';
import { featureRoutes } from './feature/index';
import { genreRoutes } from './genre/index';
import { keysRoutes } from './key/index';
import { languageRoutes } from './language/index';
import { orderRoutes } from './modules/orders/index';
import { platformRoutes } from './platform/index';
import { productRoutes } from './modules/product/index';
import { publisherRoutes } from './modules/publisher/index';
import { reviewsRoutes } from './review/index';
import { CLIENT_URL, MONGO_URI, PORT } from './utils/constants';

import dotenv from 'dotenv';
import { dealsRoutes } from './modules/deals';
import { operatingSystemRoutes } from './modules/operating-system';
import { couponRoutes } from './promo-code/index';
import { webhooksController } from './webhooks';
import { Mongo } from './mongo';

dotenv.config();

const port = PORT || 5000;
const app = express();

const run = async () => {
  try {
    await Mongo.connect();
    console.log('connected to db');
  } catch (error) {
    console.log(error);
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

  app.use('/auth', authRoutes);
  app.use('/deals', dealsRoutes);
  app.use('/keys', keysRoutes);
  app.use('/operating-systems', operatingSystemRoutes);
  app.use('/articles', articlesRoutes);
  app.use('/article-categories', articleCategoryRoutes);
  app.use('/article-tags', articleTagRoutes);
  app.use('/developers', developerRoutes);
  app.use('/features', featureRoutes);
  app.use('/currencies', currencyRoutes);
  app.use('/languages', languageRoutes);
  app.use('/genres', genreRoutes);
  app.use('/publishers', publisherRoutes);
  app.use('/products', productRoutes);
  app.use('/reviews', reviewsRoutes);
  app.use('/collections', collectionsRoutes);
  app.use('/platforms', platformRoutes);
  app.use('/discounts', discountRoutes);
  app.use('/orders', orderRoutes);
  app.use('/orders', orderRoutes);
  app.use('/promo-codes', couponRoutes);

  app.use((error, req, res, next) => {
    if (error) {
      console.log(error.message);
      const { status, message } = error;
      res.status(status || 500).json({ message });
    }
  });
  app.listen(port, () => {
    console.log('server started on port ', port);
  });
};

run();
