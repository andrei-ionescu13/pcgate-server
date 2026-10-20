import { Router } from 'express';
import type { Request, Response } from 'express';
import { getProductBySlugController } from './useCases/getProductBySlug';
import { listProductReviewsController } from './useCases/listProductReviews';
import { listNewReleasesController } from './useCases/listNewReleases';
import { searchProductsController } from './useCases/searchProducts';
import { withToken } from '../../middleware/with-token';
export const productRoutes = Router();

productRoutes.get('/', (req: Request, res: Response) => searchProductsController.execute(req, res));
productRoutes.get('/new-releases', (req: Request, res: Response) =>
  listNewReleasesController.execute(req, res),
);
productRoutes.get('/:slug/reviews', withToken, (req: Request, res: Response) =>
  listProductReviewsController.execute(req, res),
);
productRoutes.get('/:slug', (req: Request, res: Response) =>
  getProductBySlugController.execute(req, res),
);
