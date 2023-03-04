import mongoose from "mongoose";
const { Schema } = mongoose;

const ArticleSchema = new Schema({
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
  status: {
    type: String,
    enum: ['draft', 'published', 'archived'],
    default: 'draft',
  },
  category: {
    type: String,
    enum: ['news', 'games', 'reviews'],
    default: 'draft',
  },
  markdown: {
    type: String,
    required: true
  },
  coverImage: {
    type: String,
    required: true
  },
  coverImagePublicId: {
    type: String,
    required: true
  },
  metaTitle: {
    type: String,
    required: true
  },
  metaDescription: {
    type: String,
    required: true
  },
  metaKeywords: [{
    type: String,
    required: true
  }],
  createdAt: {
    type: Date,
    default: Date.now
  },
  updatedAt: {
    type: Date
  },
});

export const ArticleModel = mongoose.model('Article', ArticleSchema);
