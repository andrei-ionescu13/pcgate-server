import { LanguageRepo } from '../../LanguageRepo';
import { LanguageModel } from '../../model';
import { ListLanguagesController } from './ListLanguagesController';
import { ListLanguagesUseCase } from './ListLanguagesUseCase';

const languageRepo = new LanguageRepo(LanguageModel);
const listLanguagesUseCase = new ListLanguagesUseCase(languageRepo);
export const listLanguagesController = new ListLanguagesController(listLanguagesUseCase);
