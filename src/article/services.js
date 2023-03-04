import { articleDb } from "./index.js";

const searchArticles = async (query) => {
  const articles = await articleDb.searchArticles(query)
  const count = await articleDb.getArticlesCount(query)
  return {
    articles,
    count
  }
}

export const articleServices = {
  searchArticles
}