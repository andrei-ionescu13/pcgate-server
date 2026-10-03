import { Mongo } from '../../../../mongo';
import { FeatureQeuriesRepo } from '../../repo/queries';
import { ListFeaturesController } from './listFeaturesController';
import { ListFeaturesUseCase } from './listFeaturesUseCase';

const featureQeuriesRepo = new FeatureQeuriesRepo(Mongo.getCollection('features'));
const listFeaturesUseCase = new ListFeaturesUseCase(featureQeuriesRepo);
export const listFeaturesController = new ListFeaturesController(listFeaturesUseCase);
