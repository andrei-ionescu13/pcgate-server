import { FeatureRepo } from '../../featureRepo';
import { FeatureModel } from '../../model';
import { GetFeatureBySlugController } from './getFeatureBySlugController';
import { GetFeatureBySlugUseCase } from './getFeatureBySlugUseCase';

const featureRepo = new FeatureRepo(FeatureModel);
const getFeatureBySlugUseCase = new GetFeatureBySlugUseCase(featureRepo);
export const getFeatureBySlugController = new GetFeatureBySlugController(getFeatureBySlugUseCase);
