import { Router } from 'express';
import type { Request, Response } from 'express';
import { getProductBySlugController } from './use-cases/getProductBySlug';
import { listProductReviewsController } from './use-cases/listProductReviews';
import { listNewReleasesController } from './use-cases/listNewReleases';
import { searchProductsController } from './use-cases/searchProducts';
import { withToken } from '../middleware/with-token';
const router = Router();

router.get('/', (req: Request, res: Response) => searchProductsController.execute(req, res));
router.get('/new-releases', (req: Request, res: Response) =>
  listNewReleasesController.execute(req, res),
);
router.get('/:slug/reviews', withToken, (req: Request, res: Response) =>
  listProductReviewsController.execute(req, res),
);
router.get('/:slug', (req: Request, res: Response) => getProductBySlugController.execute(req, res));

export default router;
