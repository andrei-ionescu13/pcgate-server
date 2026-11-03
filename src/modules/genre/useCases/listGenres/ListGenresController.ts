import { Request, Response } from 'express';
import { ListGenresRequestDto } from './ListGenresRequestDto';
import { ListGenresUseCase } from './ListGenresUseCase';
import { BaseController } from '../../../../baseController';

export class ListGenresController extends BaseController {
  constructor(private useCase: ListGenresUseCase) {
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
      const genres = result.value;
      return this.ok(res, genres);
    } catch (error) {
      console.trace(error);
      return this.fail(res, error);
    }
  };
}
