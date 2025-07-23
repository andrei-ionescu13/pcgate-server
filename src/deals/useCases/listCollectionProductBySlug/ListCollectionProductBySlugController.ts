import { Request, Response } from 'express';
import { BaseController } from '../../../BaseController';
import { ListDealProductBySlugRequestDto } from './ListCollectionProductBySlugRequestDto';
import { ListDealProductBySlugUseCase } from './ListCollectionProductBySlugUseCase';

export class ListDealProductBySlugController extends BaseController {
  constructor(private useCase: ListDealProductBySlugUseCase) {
    super();
    this.useCase = useCase;
  }

  executeImpl = async (req: Request, res: Response) => {
    const dto: ListDealProductBySlugRequestDto = {
      page: req.query.page ? Number.parseInt(req.query.page as string) : 0,
      slug: req.params.slug,
      currency: req.cookies.currency,
    };

    try {
      const result = await this.useCase.execute(dto);

      if (result.isLeft()) {
        const error = result.value.getErrorValue();

        switch (error.constructor) {
          default:
            return this.fail(res, error);
        }
      }

      const value = result.value.getValue();
      return this.ok(res, value);
    } catch (error) {
      console.log(error);
      return this.fail(res, error);
    }
  };
}
