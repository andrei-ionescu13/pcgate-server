import { Model } from 'mongoose';
import { Feature } from './model';

export interface FeatureRepoI {
  listFeatures: any;
  getFeatureBySlug: any;
}

export class FeatureRepo implements FeatureRepoI {
  constructor(private featureModel: Model<Feature>) {}

  listFeatures = () => this.featureModel.find({});

  getFeatureBySlug = (slug: string) => this.featureModel.findOne({ slug });
}
