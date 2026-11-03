import { Request, Response } from 'express';
import { ListLanguagesRequestDto } from './ListLanguagesRequestDto';
import { ListLanguagesUseCase } from './ListLanguagesUseCase';
import { BaseController } from '../../../../baseController';

export class ListLanguagesController extends BaseController {
  constructor(private useCase: ListLanguagesUseCase) {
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

      const languages = result.value;
      return this.ok(res, languages);
    } catch (error) {
      console.trace(error);
      return this.fail(res, error);
    }
  };
}
