import Joi from 'joi';
import { platformDb } from './index.js';
import { NotFoundError, ValidationError } from '../errors.js';


const getPlatform = (id) => platformDb.getPlatform(id)



const searchPlatforms = async (query) => {
  const platforms = await platformDb.searchPlatforms(query)
  const count = await platformDb.getPlatformsCount(query)
  return { platforms, count }
}

const listPlatforms = () => platformDb.listPlatforms();




export const platformServices = {
  searchPlatforms,
  listPlatforms,
  getPlatform
}