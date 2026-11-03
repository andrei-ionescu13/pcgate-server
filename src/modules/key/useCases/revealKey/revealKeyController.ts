import { Request, Response } from 'express';
import { RevealKeyRequestDto } from './revealKeyRequestDto';
import { RevealKeyErrors, RevealKeyUseCase } from './revealKeyUseCase';
import { BaseController } from '../../../../baseController';
import { DecodedRequest } from '../../../../decodedRequest';
import { UseCaseErrors } from '../../../../useCaseErrors';

export class RevealKeyController extends BaseController {
  constructor(private useCase: RevealKeyUseCase) {
    super();
    this.useCase = useCase;
  }

  executeImpl = async (req: DecodedRequest, res: Response) => {
    const dto: RevealKeyRequestDto = {
      userId: req.user,
      keyId: req.params.keyId,
    };

    try {
      const result = await this.useCase.execute(dto);

      if (result.isErr()) {
        const error = result.error;

        switch (error.constructor) {
          case RevealKeyErrors.UserHasNoKeyError:
            return this.forbidden(res, error.message);

          case UseCaseErrors.NotFound:
            return this.notFound(res, error.message);

          case UseCaseErrors.DomainValidation:
            return this.conflict(res, error.message);

          default:
            return this.fail(res, error);
        }
      }

      const keyValue = result.value;
      return this.ok(res, keyValue);
    } catch (error) {
      console.trace(error);
      return this.fail(res, error);
    }
  };
}
