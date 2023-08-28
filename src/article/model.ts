import { model, Schema } from 'mongoose';

export interface IArticleModel {
  title: string;
  description: string;
  slug: string;
  status: 'draft' | 'published' | 'archived';
  category: 'news' | 'games' | 'reviews';
  markdown: string;
  coverImage: string;
  coverImagePublicId: string;
  metaTitle: string;
  metaDescription: string;
  metaKeywords: string[];
  createdAt: Date;
  updatedAt?: Date;
}

const ArticleSchema = new Schema<IArticleModel>({
  title: {
    type: String,
    required: true,
  },
  description: {
    type: String,
    required: true,
  },
  slug: {
    type: String,
    required: true,
  },
  status: {
    type: String,
    enum: ['draft', 'published', 'archived'],
    default: 'draft',
  },
  category: {
    type: String,
    enum: ['news', 'games', 'reviews'],
  },
  markdown: {
    type: String,
    required: true,
  },
  coverImage: {
    type: String,
    required: true,
  },
  coverImagePublicId: {
    type: String,
    required: true,
  },
  metaTitle: {
    type: String,
    required: true,
  },
  metaDescription: {
    type: String,
    required: true,
  },
  metaKeywords: [
    {
      type: String,
      required: true,
    },
  ],
  createdAt: {
    type: Date,
    default: Date.now,
  },
  updatedAt: {
    type: Date,
  },
});

export const ArticleModel = model<IArticleModel>('Article', ArticleSchema);
