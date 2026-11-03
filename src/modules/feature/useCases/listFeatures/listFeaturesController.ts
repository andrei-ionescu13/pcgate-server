import { Request, Response } from 'express';
import { ListFeaturesUseCase } from './listFeaturesUseCase';
import { BaseController } from '../../../../baseController';

export class ListFeaturesController extends BaseController {
  constructor(private useCase: ListFeaturesUseCase) {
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

      const features = result.value;
      return this.ok(res, features);
    } catch (error) {
      console.trace(error);
      return this.fail(res, error);
    }
  };
}
