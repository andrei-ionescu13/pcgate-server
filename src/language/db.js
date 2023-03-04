export class LanguageDb {
  LanguageModel;

  constructor(LanguageModel) {
    this.LanguageModel = LanguageModel;
  }

  listLanguages = () => this.LanguageModel.find({});
}