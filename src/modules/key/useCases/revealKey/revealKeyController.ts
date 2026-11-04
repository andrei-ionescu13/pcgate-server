import { Request, Response } from 'express';
import { RevealKeyErrors, RevealKeyUseCase } from './revealKeyUseCase';
import { BaseController } from '../../../../baseController';
import { DecodedRequest } from '../../../../decodedRequest';
import { UseCaseErrors } from '../../../../useCaseErrors';
import { zodRequestValidationError } from '../../../../zodErrors';
import * as z from 'zod';

const schema = z.object({
  userId: z.uuidv7(),
  keyId: z.uuidv7(),
});

export type RevealKeyRequestDto = z.infer<typeof schema>;

export class RevealKeyController extends BaseController {
  constructor(private useCase: RevealKeyUseCase) {
    super();
    this.useCase = useCase;
  }

  executeImpl = async (req: DecodedRequest, res: Response) => {
    const validation = schema.safeParse({
      userId: req.user,
      keyId: req.params.keyId,
    });

    if (validation.error) {
      return this.forbidden(res, zodRequestValidationError(validation.error).message);
    }

    const dto = validation.data;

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
