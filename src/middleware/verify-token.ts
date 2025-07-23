//@ts-nocheck
import jwt from 'jsonwebtoken';
import { ACCESS_TOKEN_SECRET } from '../constants';

export const verifyToken = (req, res, next) => {
  const { accessToken } = req.cookies || {};

  if (!accessToken) {
    return res.status(401).send({ message: 'Access token required' });
  }

  try {
    const decoded = jwt.verify(accessToken, ACCESS_TOKEN_SECRET);

    req.user = decoded.userId;
    next();
  } catch (err) {
    console.log(err);
    return res.status(401).send({ message: 'Invalid access token' });
  }
};
