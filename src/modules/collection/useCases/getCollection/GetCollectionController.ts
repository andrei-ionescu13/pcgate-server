import { Request, Response } from 'express';
import { BaseController } from '../../../../baseController';
import { GetCollectionRequestDto } from './GetCollectionRequestDto';
import { GetCollectionErrors, GetCollectionUseCase } from './GetCollectionUseCase';

export class GetCollectionController extends BaseController {
  constructor(private useCase: GetCollectionUseCase) {
    super();
    this.useCase = useCase;
  }

  executeImpl = async (req: Request, res: Response) => {
    const dto: GetCollectionRequestDto = { slug: req.params.slug };

    try {
      const result = await this.useCase.execute(dto);

      if (result.isErr()) {
        const error = result.error;

        switch (error.constructor) {
          case GetCollectionErrors.NotFoundError:
            return this.notFound(res, error.message);

          default:
            return this.fail(res, error);
        }
      }
      const collection = result.value;
      return this.ok(res, collection);
    } catch (error) {
      console.trace(error);
      return this.fail(res, error);
    }
  };
}
