import { Request, Response } from 'express';
import { BaseController } from '../../../../baseController';
import { ListCollectionsRequestDto } from './ListCollectionsRequestDto';
import { ListCollectionsUseCase } from './ListCollectionsUseCase';

export class ListCollectionsController extends BaseController {
  constructor(private useCase: ListCollectionsUseCase) {
    super();
    this.useCase = useCase;
  }

  executeImpl = async (req: Request, res: Response) => {
    try {
      const result = await this.useCase.execute();

      if (result.isErr()) {
        const error = result.error;

        switch (error.constructor) {
          default:
            return this.fail(res, error);
        }
      }

      const collections = result.value;
      return this.ok(res, collections);
    } catch (error) {
      console.trace(error);
      return this.fail(res, error);
    }
  };
}
