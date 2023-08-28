import { Request, Response } from 'express';
import { BaseController } from '../../../BaseController';
import { ListPopularTagsRequestDto } from './ListPopularTagsRequestDto';
import { ListPopularTagsUseCase } from './ListPopularTagsUseCase';

export class ListPopularTagsController extends BaseController {
  constructor(private useCase: ListPopularTagsUseCase) {
    super();
    this.useCase = useCase;
  }

  executeImpl = async (req: Request, res: Response) => {
    try {
      const result = await this.useCase.execute();

      if (result.isLeft()) {
        const error = result.value;

        switch (error.constructor) {
          default:
            return this.fail(res, error.getErrorValue().message);
        }
      } else {
        const tags = result.value.getValue();
        return this.ok(res, { tags });
      }
    } catch (err) {
      return this.fail(res, err);
    }
  };
}
