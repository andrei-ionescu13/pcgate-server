import cookieParser from 'cookie-parser';
import cors from 'cors';
import express, { Request, Response } from 'express';
import mongoose from 'mongoose';
import { articleCategoryRoutes } from './article-category/index';
import { articleTagRoutes } from './article-tag/index';
import { articlesRoutes } from './article/index';
import { authRoutes } from './auth/index';
import { collectionsRoutes } from './collection/index';
import { currencyRoutes } from './currency/index';
import { developerRoutes } from './developer/index';
import { discountRoutes } from './discount/index';
import { featureRoutes } from './feature/index';
import { genreRoutes } from './genre/index';
import { keysRoutes } from './key/index';
import { languageRoutes } from './language/index';
import { orderRoutes } from './orders/index';
import { platformRoutes } from './platform/index';
import { productRoutes } from './product/index';
import { publisherRoutes } from './publisher/index';
import { reviewsRoutes } from './review/index';
import { MONGO_URI, PORT } from './utils/constants';

import dotenv from 'dotenv';
import { CLIENT_URL } from './constants';
import { dealsRoutes } from './deals';
import { operatingSystemRoutes } from './operating-system';
import { promoCodeRoutes } from './promo-code/index';
import { webhooksController } from './webhooks';
dotenv.config();

const port = PORT || 5000;
const app = express();

const run = async () => {
  if (!MONGO_URI) {
    console.error('no mongo uri defined');
    process.exit();
  }
  app.use(cookieParser());
  app.use(
    cors({
      origin: CLIENT_URL,
      credentials: true,
    }),
  );
  await mongoose.connect(MONGO_URI);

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
  app.use('/promo-codes', promoCodeRoutes);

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
