import { ArticleDto, ArticleMapper } from '../articleMapper';
import { Collection } from 'mongodb';
import { ArticleDoc } from '../model';

interface Query {
  keyword?: string;
  category?: string;
  tag?: string;
  page?: number;
  limit?: number;
}

export interface ArticleQueriesRepoI {
  getArticleBySlug: (slug: string) => Promise<ArticleDto | null>;
  listPinnedArticles: (slug: string) => Promise<ArticleDto[]>;
  searchArticles: (query: any) => Promise<{ articles: ArticleDto[]; count: number }>;
  listArticles: () => Promise<ArticleDto[]>;
}

export class ArticleQueriesRepo implements ArticleQueriesRepoI {
  constructor(private collection: Collection<ArticleDoc>) {}

  async getArticleBySlug(slug: string): Promise<ArticleDto | null> {
    const doc = await this.collection
      .aggregate([
        {
          $match: {
            slug,
          },
        },
        {
          $lookup: {
            from: 'article_categories',
            localField: 'category',
            foreignField: '_id',
            as: 'category',
          },
        },
        {
          $unwind: '$category',
        },
        {
          $lookup: {
            from: 'article_tags',
            localField: 'tags',
            foreignField: '_id',
            as: 'tags',
          },
        },
      ])
      .next();

    if (!doc) return null;

    return ArticleMapper.toDto(doc);
  }

  async searchArticles(query: Query) {
    const { keyword = '', category, page = 1, tag, limit = 12 } = query;
    const pipeline = [
      {
        $lookup: {
          from: 'article_categories',
          localField: 'category',
          foreignField: '_id',
          as: 'category',
        },
      },
      {
        $unwind: '$category',
      },
      {
        $lookup: {
          from: 'article_tags',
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
          articles: [{ $skip: (page - 1) * limit }, { $limit: limit }],
          count: [
            {
              $count: 'count',
            },
          ],
        },
      },
      {
        $addFields: {
          count: { $ifNull: [{ $arrayElemAt: ['$count.count', 0] }, 0] },
        },
      },
    ];
    const [result] = await this.collection.aggregate(pipeline).toArray();

    return {
      articles: ArticleMapper.toDtoList(result.articles),
      count: result.count,
    };
  }

  async listPinnedArticles() {
    const docs = await this.collection.find({}).toArray();
    return ArticleMapper.toDtoList(docs);
  }

  async listArticles() {
    const docs = await this.collection.find({}).toArray();
    return ArticleMapper.toDtoList(docs);
  }
}
