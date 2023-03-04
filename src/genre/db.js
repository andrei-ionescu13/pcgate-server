import { ObjectId } from 'mongodb';

export class GenreDb {
  GenreModel;

  constructor(GenreModel) {
    this.GenreModel = GenreModel;
  }

  createGenre = (props) => this.GenreModel.create(props);

  getGenre = (id) => this.GenreModel.findOne({ _id: ObjectId(id) }).exec()

  deleteGenre = (id) => this.GenreModel.remove({ _id: id });

  deleteMultipleGenres = (ids) => this.GenreModel.deleteMany({ _id: { $in: ids } });

  listGenres = () => this.GenreModel.find({});

  updateGenre = (id, props) => this.GenreModel.findOneAndUpdate({ _id: ObjectId(id) }, { $set: props }, { new: true })

  searchGenres = (query) => {
    const { keyword = '', sortBy = 'createdAt', sortOrder = 'asc', page, limit } = query;
    return this.GenreModel
      .find({
        name: {
          $regex: keyword,
          $options: 'i'
        }
      })
      .sort({
        [sortBy]: sortOrder
      })
      .skip(page * limit)
      .limit(limit)
      .exec()
  }

  getGenresCount = (query) => {
    const { keyword } = query;

    return this.GenreModel
      .find({
        title: {
          $regex: keyword,
          $options: 'i'
        }
      })
      .count()
  }

  // duplicateGenre = async (id) => {
  //   const article = await this.getGenre(id);
  //   let { _id, ...articleProps } = article._doc;
  //   articleProps.status = 'draft';
  //   const newGenre = await this.createGenre(articleProps)
  //   return newGenre
  // }
}