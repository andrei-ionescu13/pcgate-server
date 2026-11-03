import { Request, Response } from 'express';
import { BaseController } from '../../../../baseController';
import { GetDealRequestDto } from './getDealRequestDto';
import { GetDealUseCase } from './getDealUseCase';
import { UseCaseErrors } from '../../../../useCaseErrors';

export class GetDealController extends BaseController {
  constructor(private useCase: GetDealUseCase) {
    super();
    this.useCase = useCase;
  }

  executeImpl = async (req: Request, res: Response) => {
    const dto: GetDealRequestDto = {
      slug: req.params.slug,
    };

    try {
      const result = await this.useCase.execute(dto);

      if (result.isErr()) {
        const error = result.error;

        switch (error.constructor) {
          case UseCaseErrors.NotFound:
            return this.notFound(res, error.message);

          default:
            return this.fail(res, error);
        }
      }

      const deal = result.value;
      return this.ok(res, deal);
    } catch (error) {
      console.trace(error);
      return this.fail(res, error);
    }
  };
}
