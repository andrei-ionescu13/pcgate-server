import { Request, Response } from 'express';
import { BaseController } from '../../../../BaseController';
import { ListDealProductsBySlugRequestDto } from './ListCollectionProductsBySlugRequestDto';
import { ListDealProductsBySlugUseCase } from './ListCollectionProductsBySlugUseCase';

export class ListDealProductsBySlugController extends BaseController {
  constructor(private useCase: ListDealProductsBySlugUseCase) {
    super();
    this.useCase = useCase;
  }

  executeImpl = async (req: Request, res: Response) => {
    const dto: ListDealProductsBySlugRequestDto = {
      page: req.query.page ? Number.parseInt(req.query.page as string) : 0,
      slug: req.params.slug,
      currency: req.cookies.currency,
    };

    try {
      const result = await this.useCase.execute(dto);

      if (result.isErr()) {
        const error = result.error;

        switch (error.constructor) {
          default:
            return this.fail(res, error);
        }
      }

      const value = result.value;
      return this.ok(res, value);
    } catch (error) {
      console.log(error);
      return this.fail(res, error);
    }
  };
}
