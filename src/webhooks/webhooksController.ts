import { Request, Response } from 'express';
import { BaseController } from '../BaseController';
import { WebhooksRequestDto } from './webhooksRequestDto';
import { WebhooksUseCase } from './webhooksUseCase';

export class WebhooksController extends BaseController {
  constructor(private useCase: WebhooksUseCase) {
    super();
    this.useCase = useCase;
  }

  executeImpl = async (req: Request, res: Response) => {
    const dto: WebhooksRequestDto = {
      event: req.body,
      //todo check for a better approach
      body: req.body,
      signature: req.headers['stripe-signature'] as string,
    };

    try {
      const result = await this.useCase.execute(dto);

      // if (result.isLeft()) {
      //   const error = result.value;

      //   switch (error.constructor) {
      //     case UseCaseErrors.NotFound:
      //       return this.notFound(res, error.getErrorValue().message);

      //     case WebhooksErrors.OrderCompleted:
      //       return this.forbidden(res, error.getErrorValue().message);

      //     default:
      //       return this.fail(res, error);
      //   }
      // }

      // const value = result.value.getValue();
      return this.ok(res, {});
    } catch (error) {
      console.log(error);
      return this.fail(res, error);
    }
  };
}
