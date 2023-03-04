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

const CollectionSchema = new Schema({
  cover: ImageSchema,
  title: {
    type: String,
    required: true
  },
  description: {
    type: String,
    required: true
  },
  slug: {
    type: String,
    required: true
  },
  startDate: {
    type: Date,
    required: true
  },
  endDate: {
    type: Date,
  },
  meta: {
    title: {
      type: String,
      required: true
    },
    description: {
      type: String,
      required: true
    },
    keywords: [{
      type: String,
      required: true
    }]
  },
  createdAt: {
    type: Date,
    default: Date.now
  },
  updatedAt: {
    type: Date
  },
  products: [{ type: Schema.Types.ObjectId, ref: 'Product' }],
});

export const CollectionModel = mongoose.model('Collection', CollectionSchema);
