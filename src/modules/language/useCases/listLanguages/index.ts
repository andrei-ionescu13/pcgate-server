import { Mongo } from '../../../../mongo';
import { LanguageQueriesRepo } from '../../repo/queries';
import { ListLanguagesController } from './ListLanguagesController';
import { ListLanguagesUseCase } from './ListLanguagesUseCase';

const languageQueriesRepo = new LanguageQueriesRepo(Mongo.getCollection('languages'));
const listLanguagesUseCase = new ListLanguagesUseCase(languageQueriesRepo);
export const listLanguagesController = new ListLanguagesController(listLanguagesUseCase);
