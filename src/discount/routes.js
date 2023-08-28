//@ts-nocheck
import express from "express";
import { discountController } from './index'
const router = express.Router();

router.put('/:id', discountController.updateDiscount)
router.get('/search', discountController.searchDiscounts)
router.get('/:id', discountController.getDiscount)
router.post('/', discountController.createDiscount)
router.delete('/:id', discountController.deleteDiscount)
router.delete('/', discountController.deleteMultipleDiscounts)
router.put('/:id/deactivate', discountController.deactivateDiscount)

export default router;