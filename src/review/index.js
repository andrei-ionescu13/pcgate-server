import { ReviewDb } from './db.js';
import { ReviewModel } from './model.js';
export { reviewController } from './controller.js';
export { reviewServices } from './services.js';
export { default as reviewsRoutes } from './routes.js';

export const reviewDb = new ReviewDb(ReviewModel)
