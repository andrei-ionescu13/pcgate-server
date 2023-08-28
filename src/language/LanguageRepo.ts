import { Model } from 'mongoose';
import { Repo } from '../repo';
import { LanguageSchemaI } from './model';

export interface LanguageRepoI extends Repo {
  listLanguages: () => Promise<LanguageSchemaI[]>;
}

export class LanguageRepo implements LanguageRepoI {
  constructor(private languageModel: Model<LanguageSchemaI>) {}

  exists = async (id: string) => !!(await this.languageModel.findById(id));

  listLanguages = (): Promise<LanguageSchemaI[]> => this.languageModel.find({});
}
