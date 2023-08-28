import { Response } from 'express';
import { BaseController } from '../../../BaseController';
import { DecodedRequest } from '../../../DecodedRequest';
import { AddReviewRequestDto } from './AddReviewRequestDto';
import { AddReviewErrors, AddReviewUseCase } from './AddReviewUseCase';
import { z, ZodObject } from 'zod';

const Schema = z.object({
  body: z.object({
    userName: z.string(),
    content: z.number(),
    rating: z.number(),
    product: z.string(),
  }),
});

export class AddReviewController extends BaseController {
  constructor(private useCase: AddReviewUseCase) {
    super();
    this.useCase = useCase;
  }

  public getSchema = () => {
    return Schema;
  };

  executeImpl = async (req: DecodedRequest, res: Response) => {
    const body = req.body;
    const dto: AddReviewRequestDto = {
      userName: body.userName,
      content: body.content,
      rating: body.rating,
      userId: req.user,
      product: body.product,
    };

    try {
      const result = await this.useCase.execute(dto);

      if (result.isLeft()) {
        const error = result.value;

        switch (error.constructor) {
          case AddReviewErrors.ReviewExistsError:
            return this.forbidden(res, error.getErrorValue().message);

          default:
            return this.fail(res, error);
        }
      }

      return this.created(res);
    } catch (error) {
      console.log(error);
      return this.fail(res, error);
    }
  };
}
