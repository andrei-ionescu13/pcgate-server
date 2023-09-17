import { Request, Response } from 'express';
import { BaseController } from '../../../BaseController';
import { ListLanguagesRequestDto } from './ListLanguagesRequestDto';
import { ListLanguagesUseCase } from './ListLanguagesUseCase';

export class ListLanguagesController extends BaseController {
  constructor(private useCase: ListLanguagesUseCase) {
    super();
    this.useCase = useCase;
  }

  executeImpl = async (req: Request, res: Response) => {
    try {
      const result = await this.useCase.execute();

      if (result.isLeft()) {
        const error = result.value.getErrorValue();

        switch (error.constructor) {
          default:
            return this.fail(res, error);
        }
      }

      const languages = result.value.getValue();

      return this.ok(res, languages);
    } catch (error) {
      console.log(error);
      return this.fail(res, error);
    }
  };
}
