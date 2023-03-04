import cors from 'cors';
import express from 'express';
import mongoose from 'mongoose';
import Stripe from 'stripe';
import cookieParser from 'cookie-parser';
import { articlesRoutes } from './article/index.js';
import { currencyRoutes } from './currency/index.js';
import { languageRoutes } from './language/index.js';
import { productRoutes } from './product/index.js';
import { reviewsRoutes } from './review/index.js';
import { genreRoutes } from './genre/index.js';
import { publisherRoutes } from './publisher/index.js';
import { authRoutes } from './auth/index.js';
import { exchangeRatesDb } from './exchange_rates/index.js';
// import { userRoutes } from './users/index.js';
import { platformRoutes } from './platform/index.js';
import { discountRoutes } from './discount/index.js';
import { orderRoutes } from './orders/index.js';
import { MONGO_URI, PORT, STRIPE_SECRET_KEY } from './utils/constants.js';
import { collectionsRoutes } from './collection/index.js';
import schedule from 'node-schedule';

import dotenv from 'dotenv';
import { OPEN_EXCHANGE_RATES_APP_ID } from './constants.js';
import { promoCodeRoutes } from './promo-code/index.js';
dotenv.config();

const port = PORT || 3001;
const app = express();
const stripe = new Stripe(STRIPE_SECRET_KEY);

// app.post('/webhook', express.raw({ type: "*/*" }), async (request, response) => {
//   const sig = request.headers['stripe-signature'];
//   let event;

//   try {
//     event = stripe.webhooks.constructEvent(request.body, sig, STRIPE_SIGNING_SECRET);
//   } catch (err) {
//     console.log(err)
//     response.status(400).send(`Webhook Error: ${err.message}`);
//     return;
//   }

//   switch (event.type) {
//     case 'charge.succeeded':
//       const { amount, currency } = event.data.object;
//       const { email } = event.data.object.billing_details;
//       const user = await User.findOne({ email }).populate('cartItems.product');
//       const order = new Order({
//         user,
//         items: user.cartItems,
//         amount,
//         currency: currency.toUpperCase()
//       })
//       await order.save();
//       await User.updateOne(
//         { email },
//         {
//           $set: { cartItems: [] },
//           $push: { orders: order }
//         },
//         { new: true }
//       );
//       break;
//     default:
//       console.log(`Unhandled event type ${event.type}`);
//   }

//   response.send();
// });


// const job = schedule.scheduleJob('*/50 * * * *', async () => {
//   try {
//     const response = await fetch(`https://openexchangerates.org/api/latest.json?app_id=${OPEN_EXCHANGE_RATES_APP_ID}`);
//     const data = await response.json();
//     const rates = data.rates;
//     await exchangeRatesDb.createExchangeRates.create(rates);
//   } catch (error) {
//     console.log(error);
//   }
// });

// app.get('/currencies', async (req, res) => {

//   res.json(currencies);
// })

app.use(cookieParser());
app.use(express.json());
app.use(cors({ credentials: true, origin: 'http://localhost:3000' }));
mongoose.connect(MONGO_URI, { useNewUrlParser: true, useUnifiedTopology: true });

// app.use('/auth', authRoutes);
// app.use('/checkout', checkoutRoutes);
// app.use('/orders', orderRoutes);
// app.use('/products', productRoutes);
// app.use('/users', userRoutes);
app.use('/auth', authRoutes);
app.use('/articles', articlesRoutes);
app.use('/currencies', currencyRoutes);
app.use('/languages', languageRoutes);
app.use('/genres', genreRoutes);
app.use('/publishers', publisherRoutes);
app.use('/products', productRoutes);
app.use('/reviews', reviewsRoutes);
// app.use('/users', userRoutes);
app.use('/collections', collectionsRoutes);
app.use('/platforms', platformRoutes);
app.use('/discounts', discountRoutes);
app.use('/orders', orderRoutes);
app.use('/orders', orderRoutes);
app.use('/promo-codes', promoCodeRoutes)

app.use((error, req, res, next) => {
  if (error) {
    console.log(error.message)
    const { status, message } = error;
    res.status(status || 500).json({ message })
  }
});
app.listen(port, () => { console.log('server started on port ', port); });