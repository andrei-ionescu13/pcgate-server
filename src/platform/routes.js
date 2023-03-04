import express from "express";
import { platformController } from './index.js'
const router = express.Router();




router.get('/', platformController.listPlatforms)
router.get('/search', platformController.searchPlatforms)
router.delete('/:id', platformController.deletePlatform)
router.delete('/', platformController.deleteMultiplePlatforms)

// router.post('/duplicate/:id', platformController.duplicateArticle)
// router.get('/:id', platformController.getArticle)
// router.put('/:id/meta', platformController.updateArticleMeta)
// router.put('/:id/status-tag', platformController.updateArticleStatusAndTag)
// router.put('/:id/details', upload.single('coverImage'), platformController.updateArticleDetails)

export default router;