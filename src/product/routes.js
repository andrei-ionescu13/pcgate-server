import express from 'express';
import { productController } from './controller.js';
import { withToken } from '../middleware/with-token.js';
const router = express.Router();

router.get('/', productController.searchProducts);
router.get('/new-releases', productController.listNewReleases);
router.get('/:slug', productController.getProductBySlug);
router.get('/:slug/reviews', withToken, productController.listProductReviews);
// router.get('/:slug/reviews', withToken, productController.searchProducts);

// router.post('/', cpUpload, productController.createProduct)
// router.delete('/:id', productController.deleteProduct)
// router.delete('/', productController.deleteMultipleProducts)
// router.put('/:id/status', productController.updateProductStatus)
// router.put('/:id/meta', productController.updateProductMeta)
// router.put('/:id/media', cpUpload, productController.updateProductMedia)
// router.put('/:id/general', cpUpload, productController.updateProductGeneral)
// router.get('/:id/keys', productController.searchProductKeys)
// router.delete('/:id/keys/:keyId', productController.deleteProductKey)
// router.post('/:id/keys', productController.addProductKey)
// router.post('/:id/keys/import', upload.single('keys'), productController.importProductKeys)
// router.get('/:id/reviews', productController.searchProductReviews)

export default router;