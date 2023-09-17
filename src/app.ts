import cors from 'cors';
import express from 'express';
import mongoose from 'mongoose';
import cookieParser from 'cookie-parser';
import { articlesRoutes } from './article/index';
import { keysRoutes } from './key/index';
import { currencyRoutes } from './currency/index';
import { languageRoutes } from './language/index';
import { productRoutes } from './product/index';
import { reviewsRoutes } from './review/index';
import { genreRoutes } from './genre/index';
import { publisherRoutes } from './publisher/index';
import { authRoutes } from './auth/index';
import { platformRoutes } from './platform/index';
import { discountRoutes } from './discount/index';
import { developerRoutes } from './developer/index';
import { featureRoutes } from './feature/index';
import { orderRoutes } from './orders/index';
import { MONGO_URI, PORT } from './utils/constants';
import { collectionsRoutes } from './collection/index';
import dotenv from 'dotenv';
import { promoCodeRoutes } from './promo-code/index';
import { operatingSystemRoutes } from './operating-system';
dotenv.config();

const port = PORT || 3001;
const app = express();

const run = async () => {
  if (!MONGO_URI) {
    console.error('no mongo uri defined');
    process.exit();
  }
  app.use(cookieParser());
  app.use(express.json());
  app.use(
    cors({
      origin: '*',
      credentials: true,
    }),
  );
  await mongoose.connect(MONGO_URI);

  app.use('/auth', authRoutes);
  app.use('/keys', keysRoutes);
  app.use('/operating-systems', operatingSystemRoutes);
  app.use('/articles', articlesRoutes);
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
