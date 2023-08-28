import { AppError } from '../../../AppError';
import { NotFoundError } from '../../../errors';
import { Either, Result, left, right } from '../../../Result';
import { uploader } from '../../../uploader';
import { UseCase } from '../../../use-case';
import { UserRepo } from '../../UserRepo';
import { ChangeUserAvatarRequestDto } from './ChangeUserAvatarRequestDto';

type Response = Either<AppError.UnexpectedError | AppError.UserNotFound, Result<any>>;

export class ChangeUserAvatarUseCase implements UseCase<ChangeUserAvatarRequestDto, Response> {
  constructor(private userRepo: UserRepo) {}

  execute = async (request: ChangeUserAvatarRequestDto): Promise<Response> => {
    const { userId, file } = request;

    try {
      const user = await this.userRepo.getUserFull(userId);
      const found = !!user;

      if (!found) {
        return left(new AppError.UserNotFound());
      }

      const uploadedAvatar = await uploader.uploadFile(file, 'avatars');

      if (user.avatar?.public_id) {
        await uploader.delete(user.avatar.public_id);
      }

      await this.userRepo.updateUser(user._id, { avatar: uploadedAvatar });

      return right(Result.ok<any>(uploadedAvatar?.url));
    } catch (error) {
      console.log(error);
      return left(new AppError.UnexpectedError(error));
    }
  };
}
