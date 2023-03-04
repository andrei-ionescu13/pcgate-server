import express from "express";
import { currencyController } from './controller.js'
const router = express.Router();

router.get('/', currencyController.listCurrencies)

export default router;