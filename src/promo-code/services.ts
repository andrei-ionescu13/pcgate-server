//@ts-nocheck
import { promoCodeDb } from './index';
import { ForbiddenError, NotFoundError } from '../errors';
import { userDb } from '../auth/UserRepo';

const createPromoCode = async (props) => {
  const promoCode = await promoCodeDb.createPromoCode(props);
  await promoCode.users?.map((user) => userDb.addPromoCode(user, promoCode));

  return promoCode;
};

const getPromoCode = async (id) => {
  let promoCode = await promoCodeDb.getPromoCode(id);
  return promoCode;
};

const searchPromoCodes = async (query) => {
  const promoCodes = await promoCodeDb.searchPromoCodes(query);
  const count = await promoCodeDb.getPromoCodesCount(query);

  return { promoCodes, count };
};

const deletePromoCode = async (id) => {
  const promoCode = await promoCodeDb.getPromoCode(id);

  if (!promoCode) {
    throw new NotFoundError('promo code not found');
  }

  await promoCodeDb.deletePromoCode(id);
  await promoCode.users?.map((user) => userDb.deletePromoCode(user._id, promoCode._id));
  return promoCode;
};

const updatePromoCode = async (id, props) => {
  const promoCode = await promoCodeDb.getPromoCode(id);

  if (!promoCode) {
    throw new NotFoundError('promo code not found');
  }

  if (!!promoCode.users?.length) {
    if (props.userSelection === 'selected') {
      const prevUsers = promoCode.users.map((x) => x._id.toString());
      const removedUsers = prevUsers.filter((user) => !props.users.includes(user));
      await removedUsers.map((user) => userDb.deletePromoCode(user, promoCode._id));
    } else {
      const prevUsers = promoCode.users.map((x) => x._id.toString());
      await prevUsers.map((user) => userDb.deletePromoCode(user, promoCode._id));
    }
  }

  const updatedPromoCode = await promoCodeDb.updatePromoCode(id, props);
  await updatedPromoCode.users?.map((user) => userDb.addPromoCode(user, promoCode));

  return updatedPromoCode;
};

const deactivatePromoCode = async (id) => {
  const promoCode = await promoCodeDb.getPromoCode(id);

  if (!promoCode) {
    throw new NotFoundError('promo code not found');
  }

  await promoCodeDb.updatePromoCode(id, { endDate: Date.now() });
  return promoCode;
};

export const promoCodeService = {
  createPromoCode,
  getPromoCode,
  searchPromoCodes,
  deletePromoCode,
  deactivatePromoCode,
  updatePromoCode,
};
