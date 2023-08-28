//@ts-nocheck
import { ReviewRepo } from './ReviewRepo';
import { ReviewModel } from './model';
export { reviewController } from './controller';
export { reviewServices } from './services';
export { default as reviewsRoutes } from './routes';

export const reviewDb = new ReviewRepo(ReviewModel);
