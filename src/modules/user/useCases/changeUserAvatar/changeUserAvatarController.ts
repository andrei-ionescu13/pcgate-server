import { Request, Response } from 'express';
import { BaseController } from '../../../../baseController';
import { DecodedRequest } from '../../../../decodedRequest';
import { ChangeUserAvatarRequestDto } from './changeUserAvatarRequestDto';
import { ChangeUserAvatarUseCase } from './changeUserAvatarUseCase';
import { UseCaseErrors } from '../../../../useCaseErrors';

export class ChangeUserAvatarController extends BaseController {
  constructor(private useCase: ChangeUserAvatarUseCase) {
    super();
    this.useCase = useCase;
  }

  executeImpl = async (req: DecodedRequest, res: Response) => {
    const dto: ChangeUserAvatarRequestDto = {
      file: req.file,
      userId: req.user,
    };

    try {
      const result = await this.useCase.execute(dto);

      if (result.isErr()) {
        const error = result.error;

        switch (error.constructor) {
          case UseCaseErrors.NotFound:
            return this.notFound(res, error.message);

          case UseCaseErrors.DomainValidation:
            return this.conflict(res, error.message);

          default:
            return this.fail(res, error);
        }
      }

      const url = result.value;

      return this.ok(res, url);
    } catch (error) {
      console.log(error);
      return this.fail(res, error);
    }
  };
}
