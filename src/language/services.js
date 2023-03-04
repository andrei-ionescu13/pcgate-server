import { languageDb } from './index.js';

const listLanguages = () => languageDb.listLanguages();

export const languageServices = {
  listLanguages
}