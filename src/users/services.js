import { userDb } from './index.js';

const getUser = (id) => userDb.getUser(id)

const searchUsers = async (query) => {
  const users = await userDb.searchUsers(query)
  const count = await userDb.getUsersCount(query)
  return { users, count }
}

const updateUser = async () => {

}

const createUser = (props) => userDb.createUser(props)

const addReview = (id, review) => userDb.addReview(id, review)

const deleteReview = (id, review) => userDb.deleteReview(id, review)

export const userServices = {
  searchUsers,
  updateUser,
  getUser,
  createUser,
  addReview,
  deleteReview
}