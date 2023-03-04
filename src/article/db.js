import { ObjectId } from 'mongodb';

export class ArticleDb {
  ArticleModel;

  constructor(ArticleModel) {
    this.ArticleModel = ArticleModel;
  }


  getArticleBySlug = (slug) => this.ArticleModel.findOne({ slug }).exec()

  searchArticles = (query) => {
    const { keyword = '', category, page = 0, limit = 12 } = query;

    return this.ArticleModel
      .find({
        title: {
          $regex: keyword,
          $options: 'i'
        },
        ...category && ({
          category
        }),
        status: 'published'
      })
      .sort({
        createdAt: 'desc'
      })
      .skip(page * limit)
      .limit(limit)
      .exec()
  }

  getArticlesCount = (query) => {
    const { category } = query;

    return this.ArticleModel
      .find({
        ...category && ({
          category
        }),
        status: 'published'
      })
      .count()
  }
}