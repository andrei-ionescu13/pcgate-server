import mongoose from "mongoose";
const { Schema } = mongoose;

const ImageSchema = Schema({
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
  api_key: String
});

export const ProductSchema = new Schema({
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
  initialPrice: Number,
  genres: [{ type: Schema.Types.ObjectId, ref: 'Genre' }],
  releaseDate: Date,
  createdAt: {
    type: Date,
    default: Date.now
  },
  updatedAt: Date,
  publisher: { type: Schema.Types.ObjectId, ref: 'Publisher' },
  platform: { type: Schema.Types.ObjectId, ref: 'Platform' },
  developers: [String],
  languages: [String],
  features: [String],
  link: String,
  os: [String],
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
      default: 0
    },
    distribution: {
      1: {
        type: Number,
        default: 0
      },
      2: {
        type: Number,
        default: 0
      },
      3: {
        type: Number,
        default: 0
      },
      4: {
        type: Number,
        default: 0
      },
      5: {
        type: Number,
        default: 0
      },
    },
  },
  reviews: [{ type: Schema.Types.ObjectId, ref: 'Review', default: [] }],
  discount: {
    type: Schema.Types.ObjectId,
    ref: 'Discount',
    default: null
  },
});

export const ProductModel = mongoose.model('Product', ProductSchema);
