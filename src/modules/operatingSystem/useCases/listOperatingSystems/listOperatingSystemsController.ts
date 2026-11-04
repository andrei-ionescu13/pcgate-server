import { Request, Response } from 'express';
import { BaseController } from '../../../../baseController';
import { ListOperatingSystemsUseCase } from './listOperatingSystemsUseCase';

export class ListOperatingSystemsController extends BaseController {
  constructor(private useCase: ListOperatingSystemsUseCase) {
    super();
    this.useCase = useCase;
  }

  executeImpl = async (req: Request, res: Response) => {
    try {
      const result = await this.useCase.execute();

      if (result.isErr()) {
        const error = result.value;

        switch (error) {
          default:
            return this.fail(res, error);
        }
      }

      const operatingSystems = result.value;
      return this.ok(res, operatingSystems);
    } catch (error) {
      console.trace(error);
      return this.fail(res, error);
    }
  };
}
