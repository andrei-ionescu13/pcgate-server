import { Request, Response } from 'express';
import { BaseController } from '../baseController';
import { WebhooksRequestDto } from './webhooksRequestDto';
import { WebhooksErrors, WebhooksUseCase } from './webhooksUseCase';
import { UseCaseErrors } from '../useCaseErrors';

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

      if (result.isErr()) {
        const error = result.error;
        console.log(error);
        switch (error.constructor) {
          case UseCaseErrors.NotFound:
            return this.notFound(res, error.message);

          case WebhooksErrors.OrderCompleted:
            return this.forbidden(res, error.message);

          default:
            return this.fail(res, error);
        }
      }

      const value = result.value;
      return this.ok(res, value);
    } catch (error) {
      console.trace(error);
      return this.fail(res, error);
    }
  };
}
