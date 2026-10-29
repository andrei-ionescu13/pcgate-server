//@ts-nocheck
import jwt from 'jsonwebtoken';
import { ACCESS_TOKEN_SECRET } from '../constants';

export const withToken = (req, res, next) => {
  const { accessToken } = req.cookies || {};

  if (!accessToken) {
    req.user = null;
    next();
  }

  try {
    const decoded = jwt.verify(accessToken, ACCESS_TOKEN_SECRET);
    req.user = decoded._id;
    next();
  } catch (err) {
    req.user = null;
  }
};
