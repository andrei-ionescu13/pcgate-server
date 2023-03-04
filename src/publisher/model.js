import mongoose from "mongoose";
const { Schema } = mongoose;

const LogoSchema = Schema({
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

const PublisherSchema = new Schema({
  name: {
    type: String,
    required: true
  },
  logo: {
    type: LogoSchema,
    required: true
  }
});

export const PublisherModel = mongoose.model('Publisher', PublisherSchema);
