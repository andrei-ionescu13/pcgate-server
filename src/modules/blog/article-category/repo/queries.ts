import { Collection } from 'mongodb';
import { ArticleCategoryDoc } from '../model';
import { ArticleCategoryDto, ArticleCategoryMapper } from '../articleCategoryMapper';

export interface ArticleCategoryQueriesRepoI {
  listArticleCategories: () => Promise<ArticleCategoryDto[]>;
}

export class ArticleCategoryQueriesRepo implements ArticleCategoryQueriesRepoI {
  constructor(private articleCategoryModel: Collection<ArticleCategoryDoc>) {}

  async listArticleCategories() {
    const docs = await this.articleCategoryModel.find({}).toArray();
    return ArticleCategoryMapper.toDtoList(docs);
  }
}
