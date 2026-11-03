import type { Request, Response, Express } from 'express';
import { BaseController } from '../../../../baseController';
import { DecodedRequest } from '../../../../decodedRequest';
import { ChangeUserAvatarRequestDto } from './changeUserAvatarRequestDto';
import { ChangeUserAvatarUseCase } from './changeUserAvatarUseCase';
import { UseCaseErrors } from '../../../../useCaseErrors';
import { zodRequestValidationError } from '../../../../zodErrors';
import * as z from 'zod';
import { Readable } from 'stream';

export class ChangeUserAvatarController extends BaseController {
  constructor(private useCase: ChangeUserAvatarUseCase) {
    super();
    this.useCase = useCase;
  }

  executeImpl = async (req: DecodedRequest, res: Response) => {
    const schema = z.object({
      userId: z.uuidv7(),
      file: z.object({
        originalname: z.string(),
        mimetype: z.enum(['image/png', 'image/jpeg', 'image/jpg', 'image/webp']),
        size: z.number().max(5_000_000_000),
        buffer: z.instanceof(Buffer),
        fieldname: z.string(),
        encoding: z.string(),
        stream: z.instanceof(Readable),
        destination: z.string(),
        filename: z.string(),
        path: z.string(),
      }),
    });

    const validation = schema.safeParse({
      file: req.file,
      userId: req.user,
    });

    if (validation.error) {
      return this.forbidden(res, zodRequestValidationError(validation.error).message);
    }

    const dto: ChangeUserAvatarRequestDto = validation.data;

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
      console.trace(error);
      return this.fail(res, error);
    }
  };
}
