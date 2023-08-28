import { Request, Response } from 'express';
import { BaseController } from '../../../BaseController';
import { DecodedRequest } from '../../../DecodedRequest';
import { ChangeUserAvatarRequestDto } from './ChangeUserAvatarRequestDto';
import { ChangeUserAvatarUseCase } from './ChangeUserAvatarUseCase';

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

      if (result.isLeft()) {
        const error = result.value.getErrorValue();

        switch (error.constructor) {
          default:
            return this.fail(res, error);
        }
      }

      const url = result.value.getValue();

      return this.ok(res, url);
    } catch (error) {
      console.log(error);
      return this.fail(res, error);
    }
  };
}
