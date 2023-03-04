import express from "express";
import { keysController } from './controller.js'
const router = express.Router();

router.get('/', keysController.searchKeys)
router.delete('/:id', keysController.deleteKey)
router.delete('/', keysController.deleteMultipleKeys)
router.put('/:id/status', keysController.updateKeyStatus)
// router.get('/export', keysController.exportKeys)

// router.post('/', upload.single('coverImage'), productsController.createProduct)
// router.post('/', cpUpload, productsController.createProduct)
// router.get('/:id/keys', productsController.searchProductKeys)
// router.post('/:id/keys', productsController.addProductKey)
// router.delete('/:id', productsController.deleteProduct)
// router.get('/:id', productsController.getProduct)
// router.put('/:id/status', productsController.updateProductStatus)
// router.put('/:id/meta', productsController.updateProductMeta)
// router.put('/:id/general', productsController.updateProductGeneral)
// router.put('/:id/media', cpUpload, productsController.updateProductMedia)

// router.post('/duplicate/:id', productsController.duplicateProduct)
// router.put('/:id/meta', productsController.updateProductMeta)
// router.put('/:id/status-tag', productsController.updateProductStatusAndTag)
// router.put('/:id/details', upload.single('coverImage'), productsController.updateProductDetails)

export default router;