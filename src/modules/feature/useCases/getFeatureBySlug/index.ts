import { Mongo } from '../../../../mongo';
import { FeatureQeuriesRepo } from '../../repo/queries';
import { GetFeatureBySlugController } from './getFeatureBySlugController';
import { GetFeatureBySlugUseCase } from './getFeatureBySlugUseCase';

const featureQeuriesRepo = new FeatureQeuriesRepo(Mongo.getCollection('features'));
const getFeatureBySlugUseCase = new GetFeatureBySlugUseCase(featureQeuriesRepo);
export const getFeatureBySlugController = new GetFeatureBySlugController(getFeatureBySlugUseCase);
