import { Model } from 'mongoose';
import { Token } from './model';

export class TokenRepo {
  constructor(private tokenModel: Model<Token>) {}

  create = (props) => this.tokenModel.create(props);

  findByTokenAndUser = async (token, user) => this.tokenModel.findOne({ token, user });

  findByTypeAndUser = async (type, user) => this.tokenModel.findOne({ type, user });

  deleteToken = (id) => this.tokenModel.deleteOne({ _id: id });
}
