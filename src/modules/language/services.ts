//@ts-nocheck
import { languageDb } from './index';

const listLanguages = () => languageDb.listLanguages();

export const languageServices = {
  listLanguages,
};
