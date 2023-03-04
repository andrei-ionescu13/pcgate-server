import express from "express";
import { orderController } from './index.js'
import { verifyToken } from '../middleware/verify-token.js';

const router = express.Router();

// router.post('/', orderController.createUser)
router.post('/', verifyToken, orderController.createOrder)
router.get('/search', orderController.searchOrders)
router.get('/:orderNumber', orderController.getOrderByOrderNumber)
router.get('/:orderNumber/items', orderController.getOrderItems)

// router.delete('/:id', publisherController.deletePublisher)
// router.delete('/', publisherController.deleteMultiplePublishers)
// router.put('/:id', upload.single('logo'), publisherController.updatePublisher)

export default router;