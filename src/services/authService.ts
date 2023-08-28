import jwt from 'jsonwebtoken';
import { authConfig } from '../config';

export class AuthService {
  generateRefreshToken = (user) => {
    return jwt.sign(
      {
        userId: user._id,
        email: user.email,
        avatar: user.avatar?.url || user.avatar,
      },
      authConfig.refreshTokenSecret,
      { expiresIn: '7d' },
    );
  };

  generateAccessToken = (user) => {
    return jwt.sign(
      {
        userId: user._id,
        email: user.email,
        avatar: user.avatar?.url || user.avatar,
      },
      authConfig.accessTokenSecret,
      { expiresIn: '1h' },
    );
  };

  decodeRefreshToken = (token): Promise<any> =>
    new Promise((resolve, reject) => {
      jwt.verify(token, authConfig.refreshTokenSecret, (err, decoded) => {
        if (err) return resolve(null);
        return resolve(decoded);
      });
    });
}
