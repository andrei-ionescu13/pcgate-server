import mongoose, { Schema } from 'mongoose';

interface ImageSchemaI {
  asset_id: string;
  public_id: string;
  version: number;
  version_id: string;
  signature: string;
  width: number;
  height: number;
  format: string;
  resource_type: string;
  created_at: Date;
  tags: string[];
  bytes: number;
  type: string;
  etag: string;
  placeholder: boolean;
  url: string;
  secure_url: string;
  original_filename: string;
  api_key: string;
}

type Status = 'draft' | 'published' | 'archived';
type RatingDistribution = {
  1: number;
  2: number;
  3: number;
  4: number;
  5: number;
};

export interface Product {
  cover: ImageSchemaI;
  images: ImageSchemaI[];
  selectedImages: ImageSchemaI[];
  videos: string[];
  status: Status;
  title: string;
  price: number;
  initialPrice: number;
  genres: Schema.Types.ObjectId[] | string[];
  releaseDate: Date;
  createdAt: Date;
  updatedAt: Date;
  publisher: Schema.Types.ObjectId | any;
  platform: Schema.Types.ObjectId;
  developers: Schema.Types.ObjectId[] | string[];
  languages: string[];
  features: Schema.Types.ObjectId[] | any[];
  link: string;
  os: string[];
  markdown: string;
  metaTitle: string;
  metaDescription: string;
  minimumRequirements: string;
  recommendedRequirements: string;
  slug: string;
  metaKeywords: string[];
  keys: Schema.Types.ObjectId[];
  rating: {
    average: number;
    distribution: RatingDistribution;
  };
  reviews: Schema.Types.ObjectId[];
  discount: Schema.Types.ObjectId | null;
}

const ImageSchema = new Schema<ImageSchemaI>({
  asset_id: String,
  public_id: String,
  version: Number,
  version_id: String,
  signature: String,
  width: Number,
  height: Number,
  format: String,
  resource_type: String,
  created_at: Date,
  tags: [String],
  bytes: Number,
  type: String,
  etag: String,
  placeholder: Boolean,
  url: String,
  secure_url: String,
  original_filename: String,
  api_key: String,
});

export const ProductSchema = new Schema<Product>({
  cover: ImageSchema,
  images: [ImageSchema],
  selectedImages: [ImageSchema],
  videos: [String],
  status: {
    type: String,
    enum: ['draft', 'published', 'archived'],
    default: 'draft',
  },
  title: String,
  price: Number,
  genres: [{ type: Schema.Types.ObjectId, ref: 'Genre' }],
  releaseDate: Date,
  createdAt: {
    type: Date,
    default: Date.now,
  },
  updatedAt: Date,
  publisher: { type: Schema.Types.ObjectId, ref: 'Publisher' },
  platform: { type: Schema.Types.ObjectId, ref: 'Platform' },
  developers: [{ type: Schema.Types.ObjectId, ref: 'Developer' }],
  features: [{ type: Schema.Types.ObjectId, ref: 'Feature' }],
  languages: [{ type: Schema.Types.ObjectId, ref: 'Language' }],
  link: String,
  os: [{ type: Schema.Types.ObjectId, ref: 'OperatingSystem' }],
  markdown: String,
  metaTitle: String,
  metaDescription: String,
  minimumRequirements: String,
  recommendedRequirements: String,
  slug: String,
  metaKeywords: [String],
  keys: [{ type: Schema.Types.ObjectId, ref: 'Key', default: [] }],
  rating: {
    average: {
      type: Number,
      default: 0,
    },
    distribution: {
      1: {
        type: Number,
        default: 0,
      },
      2: {
        type: Number,
        default: 0,
      },
      3: {
        type: Number,
        default: 0,
      },
      4: {
        type: Number,
        default: 0,
      },
      5: {
        type: Number,
        default: 0,
      },
    },
  },
  reviews: [{ type: Schema.Types.ObjectId, ref: 'Review', default: [] }],
  discount: {
    type: Schema.Types.ObjectId,
    ref: 'Discount',
    default: null,
  },
});

export const ProductModel = mongoose.model<Product>('Product', ProductSchema);
