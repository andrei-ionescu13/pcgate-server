import express from "express";
import { articleController } from './index.js'
const router = express.Router();


router.get('/', articleController.searchArticles)
router.get('/:slug', articleController.getArticle)

export default router;