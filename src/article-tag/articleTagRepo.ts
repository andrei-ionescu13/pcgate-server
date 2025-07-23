import { Model } from 'mongoose';
import { ArticleTag } from './model';

export interface ArticleTagRepoI {
  listArticleTags: any;
}

export class ArticleTagRepo implements ArticleTagRepoI {
  constructor(private articleTagModel: Model<ArticleTag>) {}
  listArticleTags = () => this.articleTagModel.find({});
}
