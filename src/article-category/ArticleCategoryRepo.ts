import { Model } from 'mongoose';
import { ArticleCategory } from './model';

export interface ArticleCategoryRepoI {
  listArticleCategories: any;
}

export class ArticleCategoryRepo implements ArticleCategoryRepoI {
  constructor(private articleCategoryModel: Model<ArticleCategory>) {}

  listArticleCategories = () => this.articleCategoryModel.find({});
}
