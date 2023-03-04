import { languageServices } from './index.js';

export const languageController = {
  listLanguages: async (req, res, next) => {
    try {
      const languages = await languageServices.listLanguages()
      res.json(languages)
    } catch (error) {
      next(error)
    }
  },
}