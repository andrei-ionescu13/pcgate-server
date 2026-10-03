import { Collection } from 'mongodb';
import { ArticleTagDto, ArticleTagMapper } from '../articleTagMapper';
import { ArticleTagDoc } from '../model';

export interface ArticleTagQueriesRepoI {
  listArticleTags: () => Promise<ArticleTagDto[]>;
}

export class ArticleTagQueriesRepo implements ArticleTagQueriesRepoI {
  constructor(private articleTagModel: Collection<ArticleTagDoc>) {}

  async listArticleTags(): Promise<ArticleTagDto[]> {
    const docs = await this.articleTagModel.find({}).toArray();
    return ArticleTagMapper.toDtoList(docs);
  }
}
