import { Model } from 'mongoose';
import { Platform } from './model';

export interface PlatformRepoI {
  listPlatforms: () => Promise<Platform[]>;
}

export class PlatformRepo implements PlatformRepoI {
  constructor(private platformModel: Model<Platform>) {}

  listPlatforms = (): Promise<Platform[]> => this.platformModel.find({});
}
