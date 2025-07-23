import { AppError } from '../../../AppError';
import { Either, Result, left, right } from '../../../Result';
import { UseCase } from '../../../use-case';
import { DealRepoI } from '../../dealRepo';
import { ListDealsRequestDto } from './listDealsRequestDto';

type Response = Either<AppError.UnexpectedError, Result<any>>;

export class ListDealsUseCase implements UseCase<ListDealsRequestDto, Response> {
  constructor(private dealRepo: DealRepoI) {}

  execute = async (request: ListDealsRequestDto): Promise<Response> => {
    try {
      const products = await this.dealRepo.listDeals();

      return right(Result.ok(products));
    } catch (error) {
      console.log(error);
      return left(new AppError.UnexpectedError(error));
    }
  };
}
