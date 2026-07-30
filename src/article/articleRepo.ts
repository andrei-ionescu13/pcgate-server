import { Model } from 'mongoose';
import { Repo } from '../repo';
import { Article } from './model';

interface Query {
  keyword?: string;
  category?: string;
  tag?: string;
  page?: number;
  limit?: number;
}

export interface IArticleRepo extends Repo {
  getArticleBySlug: (slug: string) => Promise<Article | null>;
  listPinnedArticles: (slug: string) => Promise<Article[]>;
  searchArticles: (query: any) => Promise<Article[]>;
  getArticlesCount: (query: any) => Promise<number>;
  listArticleCategories: () => Promise<string[]>;
  listPopularTags: () => Promise<string[]>;
  listArticles: () => Promise<Article[]>;
}

export class ArticleRepo implements IArticleRepo {
  constructor(private articleModel: Model<Article>) {
    this.articleModel = articleModel;
  }

  exists = async (id: string) => !!(await this.articleModel.findById(id));

  getArticleBySlug = (slug: string) =>
    this.articleModel.findOne({ slug }).populate('category tags');

  searchArticles = async (query: Query) => {
    const { keyword = '', category, page = 0, tag, limit = 12 } = query;

    const result = await this.articleModel.aggregate([
      {
        $lookup: {
          from: 'articlecategories',
          localField: 'category',
          foreignField: '_id',
          as: 'category',
        },
      },
      { $unwind: '$category' },
      {
        $lookup: {
          from: 'articletags',
          localField: 'tags',
          foreignField: '_id',
          as: 'tags',
        },
      },
      {
        $match: {
          title: {
            $regex: keyword,
            $options: 'i',
          },
          status: 'published',
          ...(tag && {
            'tags.name': tag,
          }),
          ...(category && {
            'category.name': category,
          }),
        },
      },
      {
        $facet: {
          articles: [{ $skip: page }, { $limit: limit }],
          count: [
            {
              $count: 'count',
            },
          ],
        },
      },
      {
        $addFields: {
          count: {
            $arrayElemAt: ['$count', 0],
          },
        },
      },
      {
        $addFields: {
          count: '$count.count',
        },
      },
    ]);

    return result[0];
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

  listArticles = () => {
    return this.articleModel.find({}).lean();
  };
}
