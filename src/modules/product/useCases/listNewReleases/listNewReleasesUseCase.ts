import { UseCaseErrors } from '../../../../useCaseErrors';
import { Result } from '../../../../result';
import { UseCase } from '../../../../use-case';
import { ProductDto } from '../../productMapper';
import { ProductQueriesRepoI } from '../../repo/queries';
import { ListNewReleasesRequestDto } from './listNewReleasesRequestDto';

type Response = Result<ProductDto[], UseCaseErrors.UnexpectedError>;

export class ListNewReleasesUseCase implements UseCase<ListNewReleasesRequestDto, Response> {
  constructor(private productQueriesRepo: ProductQueriesRepoI) {}

  execute = async (request: ListNewReleasesRequestDto): Promise<Response> => {
    try {
      const { currency } = request;
      const products = await this.productQueriesRepo.listNewReleases();
      const productsWithCurrency = await convertPrice(products, currency);

      return Result.ok(productsWithCurrency);
    } catch (error) {
      console.log(error);
      return Result.fail(new UseCaseErrors.UnexpectedError(error));
    }
  };
}
