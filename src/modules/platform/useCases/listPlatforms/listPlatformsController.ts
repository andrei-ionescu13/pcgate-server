import { Request, Response } from 'express';
import { ListPlatformsUseCase } from './listPlatformsUseCase';
import { BaseController } from '../../../../baseController';

export class ListPlatformsController extends BaseController {
  constructor(private useCase: ListPlatformsUseCase) {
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

      const platforms = result.value;
      return this.ok(res, platforms);
    } catch (error) {
      console.trace(error);
      return this.fail(res, error);
    }
  };
}
