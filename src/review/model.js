import mongoose from "mongoose";
const { Schema } = mongoose;

const ReviewSchema = new Schema({
  userName: {
    type: String,
    required: true
  },
  user: { type: Schema.Types.ObjectId, ref: 'User' },
  product: { type: Schema.Types.ObjectId, ref: 'Product' },
  rating: {
    type: Number,
    required: true
  },
  content: {
    type: String,
    required: true
  },
  createdAt: {
    type: Date,
    default: Date.now
  },
  status: {
    type: String,
    enum: ['published', 'unpublished', 'flagged'],
    default: 'published'
  }
});

export const ReviewModel = mongoose.model('Review', ReviewSchema);
