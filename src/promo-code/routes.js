import express from "express";
import { promoCodeController } from './index.js'
const router = express.Router();

router.put('/:id', promoCodeController.updatePromoCode)
router.get('/search', promoCodeController.searchPromoCodes)
router.get('/:id', promoCodeController.getPromoCode)
router.post('/', promoCodeController.createPromoCode)
router.delete('/:id', promoCodeController.deletePromoCode)
router.delete('/', promoCodeController.deleteMultiplePromoCodes)
router.put('/:id/deactivate', promoCodeController.deactivatePromoCode)

export default router;