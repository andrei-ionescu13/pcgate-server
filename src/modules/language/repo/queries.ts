import { Collection } from 'mongodb';
import { LanguageDto, LanguageMapper } from '../languageMapper';
import { LanguageDoc } from '../model';

export interface LanguageQueriesRepoI {
  listLanguages: () => Promise<LanguageDto[]>;
}

export class LanguageQueriesRepo implements LanguageQueriesRepoI {
  constructor(private languageModel: Collection<LanguageDoc>) {}

  async listLanguages(): Promise<LanguageDto[]> {
    const docs = await this.languageModel.find({}).toArray();
    return LanguageMapper.toDtoList(docs);
  }
}
