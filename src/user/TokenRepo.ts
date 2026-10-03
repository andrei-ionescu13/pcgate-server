import { Model } from 'mongoose';
import { TokenDoc } from './model';

export class TokenRepo {
  constructor(private tokenModel: Model<TokenDoc>) {}

  create = (props) => this.tokenModel.create(props);

  findByTypeAndUser = async (type, user) => this.tokenModel.findOne({ type, user });

  deleteToken = (id) => this.tokenModel.deleteOne({ _id: id });
}
