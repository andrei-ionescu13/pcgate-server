import express from "express";
import { collectionController } from './index.js'
const router = express.Router();

router.get('/:slug', collectionController.getCollection);
router.get('/:slug/products', collectionController.listCollectionProducts);
router.get('/', collectionController.listCollections);

export default router;