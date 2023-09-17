import { Model } from 'mongoose';
import { Repo } from '../repo';
import { Language } from './model';

export interface LanguageRepoI extends Repo {
  listLanguages: () => Promise<Language[]>;
}

export class LanguageRepo implements LanguageRepoI {
  constructor(private languageModel: Model<Language>) {}

  exists = async (id: string) => !!(await this.languageModel.findById(id));

  listLanguages = (): Promise<Language[]> => this.languageModel.find({});
}
