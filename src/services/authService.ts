import jwt from 'jsonwebtoken';
import { authConfig } from '../config';
import { AssetDto } from '../assetMapper';

interface UserDto {
  _id: string;
  email: string;
  avatar: string | AssetDto;
}

export class AuthService {
  generateRefreshToken = (user: UserDto) => {
    return jwt.sign(
      {
        _id: user._id,
        email: user.email,
        avatar: user.avatar,
      },
      authConfig.refreshTokenSecret,
      { expiresIn: '7d' },
    );
  };

  generateAccessToken = (user: UserDto) => {
    return jwt.sign(
      {
        _id: user._id,
        email: user.email,
        avatar: user.avatar,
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
