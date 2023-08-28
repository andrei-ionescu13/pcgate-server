import mongoose from 'mongoose';
import { Asset } from '../Asset';
import { AssetSchema } from '../models/asset';
const { Schema } = mongoose;

export interface Platform {
  name: string;
  logo: Asset;
}

const PlatformSchema = new Schema<Platform>({
  name: {
    type: String,
    required: true,
  },
  logo: {
    type: AssetSchema,
    required: true,
  },
});

export const PlatformModel = mongoose.model<Platform>('Platform', PlatformSchema);
