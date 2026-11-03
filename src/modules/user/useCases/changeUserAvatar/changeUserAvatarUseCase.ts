import { UseCaseErrors } from '../../../../useCaseErrors';
import { Asset } from '../../../../asset';
import { Result } from '../../../../result';
import { UseCase } from '../../../../use-case';
import { UserCommandsRepoI } from '../../repo/user/commands';
import { ChangeUserAvatarRequestDto } from './changeUserAvatarRequestDto';
import { AssetUploader } from '../../../../assetUploader';

type Response = Result<
  string,
  UseCaseErrors.UnexpectedError | UseCaseErrors.NotFound | UseCaseErrors.DomainValidation
>;

export class ChangeUserAvatarUseCase implements UseCase<ChangeUserAvatarRequestDto, Response> {
  constructor(private userCommandsRepo: UserCommandsRepoI, private assetUploader: AssetUploader) {}

  execute = async (request: ChangeUserAvatarRequestDto): Promise<Response> => {
    const { userId, file } = request;

    try {
      const user = await this.userCommandsRepo.getUser(userId);
      if (!user) {
        return Result.fail(new UseCaseErrors.NotFound('User not found'));
      }

      const avatarOrError = await this.assetUploader.uploadFile(file, 'avatars');
      if (avatarOrError.isErr()) {
        return Result.fail(new UseCaseErrors.DomainValidation(avatarOrError.error.message));
      }

      const avatar = avatarOrError.value;

      if (user.avatar instanceof Asset) {
        await this.assetUploader.delete(user.avatar.publicId);
      }

      user.updateAvatar(avatar);
      this.userCommandsRepo.save(user);
      return Result.ok(avatar.url);
    } catch (error) {
      console.trace(error);
      return Result.fail(new UseCaseErrors.UnexpectedError(error));
    }
  };
}
