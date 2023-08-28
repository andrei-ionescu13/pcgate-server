import { Repo } from '../repo';
import { Model } from 'mongoose';
import { IArticleModel } from './model';

interface Query {
  keyword?: string;
  category?: string;
  page?: number;
  limit?: number;
}

export interface IArticleRepo extends Repo {
  getArticleBySlug: (slug: string) => Promise<IArticleModel | null>;
  listPinnedArticles: (slug: string) => Promise<IArticleModel[]>;
  searchArticles: (query: any) => Promise<IArticleModel[]>;
  getArticlesCount: (query: any) => Promise<number>;
  listArticleCategories: () => Promise<string[]>;
  listPopularTags: () => Promise<string[]>;
}

export class ArticleRepo implements IArticleRepo {
  constructor(private articleModel: Model<IArticleModel>) {
    this.articleModel = articleModel;
  }

  exists = async (id: string) => !!(await this.articleModel.findById(id));

  getArticleBySlug = (slug: string) => this.articleModel.findOne({ slug });

  searchArticles = (query: Query) => {
    const { keyword = '', category, page = 0, limit = 12 } = query;

    return this.articleModel
      .find({
        title: {
          $regex: keyword,
          $options: 'i',
        },
        ...(category && {
          category,
        }),
        status: 'published',
      })
      .sort({
        createdAt: 'desc',
      })
      .skip(page * limit)
      .limit(limit)
      .exec();
  };

  getArticlesCount = (query) => {
    const { category } = query;

    return this.articleModel
      .find({
        ...(category && {
          category,
        }),
        status: 'published',
      })
      .count();
  };

  listArticleCategories = () => {
    const result = ['news', 'games', 'reviews'];

    return new Promise<string[]>((res) => res(result));
  };

  listPopularTags = () => {
    const result = ['Pirates', 'Monsters', 'Sonic'];

    return new Promise<string[]>((res) => res(result));
  };

  listPinnedArticles = () => {
    return this.articleModel.find({});
  };
}
