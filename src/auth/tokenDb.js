export class TokenDb {
  TokenModel;

  constructor(TokenModel) {
    this.TokenModel = TokenModel;
  }

  create = (props) => this.TokenModel.create(props);

  findByTokenAndUser = async (token, user) => this.TokenModel.findOne({ token, user })

  findByTypeAndUser = async (type, user) => this.TokenModel.findOne({ type, user })

  deleteToken = (id) => this.TokenModel.remove({ _id: id });
}